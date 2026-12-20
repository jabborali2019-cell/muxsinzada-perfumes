import crypto from 'node:crypto';
import { db, getSettings, rowToOrder, STATUSES } from './db.js';

const STATUS_LABEL = {
  new: '🆕 Новый',
  confirmed: '✅ Подтверждён',
  shipped: '🚚 Отправлен',
  delivered: '🎁 Доставлен',
  cancelled: '❌ Отменён',
};

const CUSTOMER_STATUS_TEXT = {
  confirmed: 'Ваш заказ подтверждён ✅ / Buyurtmangiz tasdiqlandi ✅',
  shipped: 'Ваш заказ в пути 🚚 / Buyurtmangiz yo‘lda 🚚',
  delivered: 'Заказ доставлен. Спасибо, что выбрали нас! 🎁 / Buyurtma yetkazildi. Rahmat! 🎁',
  cancelled: 'Заказ отменён. Если это ошибка — напишите нам. / Buyurtma bekor qilindi.',
};

export const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const money = (n) => `${Number(n).toLocaleString('ru-RU').replace(/ /g, ' ')} so‘m`;

/** Проверка подписи Telegram WebApp initData. Возвращает пользователя или null. */
export function verifyInitData(initData, token) {
  if (!initData || !token) return null;
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) return null;
    params.delete('hash');
    const check = [...params.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');
    const secret = crypto.createHmac('sha256', 'WebAppData').update(token).digest();
    const calc = crypto.createHmac('sha256', secret).update(check).digest('hex');
    const a = Buffer.from(calc, 'hex');
    const b = Buffer.from(hash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const authDate = Number(params.get('auth_date') || 0);
    if (Date.now() / 1000 - authDate > 86400) return null;
    return JSON.parse(params.get('user') || 'null');
  } catch {
    return null;
  }
}

export function createBot({ token, siteUrl, adminPassword }) {
  const enabled = Boolean(token);
  const api = `https://api.telegram.org/bot${token}`;
  const isHttps = /^https:\/\//i.test(siteUrl || '');
  let me = null;
  let offset = 0;
  let running = false;

  async function call(method, payload = {}) {
    const res = await fetch(`${api}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(method === 'getUpdates' ? 40000 : 15000),
    });
    const data = await res.json();
    if (!data.ok) {
      const err = new Error(`${method}: ${data.description}`);
      err.code = data.error_code;
      throw err;
    }
    return data.result;
  }

  const safe = (p) => p.catch((e) => console.warn('[telegram]', e.message));

  const adminIds = () => db.prepare('SELECT chat_id FROM admins').all().map((r) => r.chat_id);
  const isAdmin = (chatId) => Boolean(db.prepare('SELECT 1 FROM admins WHERE chat_id = ?').get(chatId));

  function siteKeyboard() {
    if (!siteUrl || /localhost|127\.0\.0\.1/.test(siteUrl)) return undefined;
    const button = isHttps
      ? { text: '🛍 Открыть магазин / Do‘konni ochish', web_app: { url: siteUrl } }
      : { text: '🛍 Открыть магазин / Do‘konni ochish', url: siteUrl };
    return { inline_keyboard: [[button]] };
  }

  function orderText(order) {
    const lines = order.items
      .map((i) => `• ${esc(i.brand)} ${esc(i.name)} (${esc(i.volume)}) × ${i.qty} — ${money(i.price * i.qty)}`)
      .join('\n');
    return [
      `🧾 <b>Заказ ${order.code}</b>`,
      `Статус: <b>${STATUS_LABEL[order.status] || order.status}</b>`,
      '',
      `👤 ${esc(order.name)}`,
      `📞 <code>${esc(order.phone)}</code>`,
      order.address ? `📍 ${esc(order.address)}` : '',
      order.comment ? `💬 ${esc(order.comment)}` : '',
      order.tg_user_id ? `✈️ Заказ из Telegram (id ${order.tg_user_id})` : '',
      '',
      lines,
      '',
      `💰 <b>Итого: ${money(order.total)}</b>`,
      `🕒 ${esc(order.created_at)} UTC`,
    ]
      .filter((l, i, arr) => l !== '' || arr[i - 1] !== '')
      .join('\n');
  }

  function statusKeyboard(order) {
    const btn = (s) => ({ text: STATUS_LABEL[s], callback_data: `st:${order.id}:${s}` });
    const rows = [
      [btn('confirmed'), btn('shipped')],
      [btn('delivered'), btn('cancelled')],
    ];
    return { inline_keyboard: rows.map((r) => r.filter((b) => !b.callback_data.endsWith(`:${order.status}`))) };
  }

  async function notifyNewOrder(order) {
    if (!enabled) return;
    const refs = [];
    for (const chatId of adminIds()) {
      try {
        const m = await call('sendMessage', {
          chat_id: chatId,
          text: orderText(order),
          parse_mode: 'HTML',
          reply_markup: statusKeyboard(order),
        });
        refs.push({ chat_id: chatId, message_id: m.message_id });
      } catch (e) {
        console.warn('[telegram] admin notify failed', chatId, e.message);
        if (e.code === 403) db.prepare('DELETE FROM admins WHERE chat_id = ?').run(chatId);
      }
    }
    db.prepare('UPDATE orders SET tg_refs = ? WHERE id = ?').run(JSON.stringify(refs), order.id);
    if (order.tg_user_id) {
      safe(
        call('sendMessage', {
          chat_id: order.tg_user_id,
          parse_mode: 'HTML',
          text:
            `Спасибо! Ваш заказ <b>${order.code}</b> принят 🌸\nRahmat! Buyurtmangiz <b>${order.code}</b> qabul qilindi.\n\n` +
            `Сумма / Summa: <b>${money(order.total)}</b>\nМы скоро свяжемся с вами. / Tez orada bog‘lanamiz.`,
        })
      );
    }
  }

  /** Вызывается при любой смене статуса (из бота или из панели управления). */
  async function onStatusChanged(order) {
    if (!enabled) return;
    for (const ref of order.tg_refs) {
      safe(
        call('editMessageText', {
          chat_id: ref.chat_id,
          message_id: ref.message_id,
          text: orderText(order),
          parse_mode: 'HTML',
          reply_markup: statusKeyboard(order),
        })
      );
    }
    if (order.tg_user_id && CUSTOMER_STATUS_TEXT[order.status]) {
      safe(
        call('sendMessage', {
          chat_id: order.tg_user_id,
          text: `${order.code}: ${CUSTOMER_STATUS_TEXT[order.status]}`,
        })
      );
    }
  }

  async function notifyMessage(msg) {
    if (!enabled) return;
    const text =
      `✉️ <b>Сообщение с сайта</b>\n\n👤 ${esc(msg.name)}\n📞 <code>${esc(msg.phone)}</code>\n\n${esc(msg.message)}`;
    for (const chatId of adminIds()) safe(call('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML' }));
  }

  async function sendCatalog(chatId) {
    const items = db
      .prepare('SELECT * FROM products WHERE active = 1 ORDER BY featured DESC, id DESC LIMIT 12')
      .all();
    if (!items.length) return call('sendMessage', { chat_id: chatId, text: 'Каталог пока пуст.' });
    const text =
      '✨ <b>Каталог Muxsinzada Perfumes</b>\n\n' +
      items
        .map(
          (p) =>
            `<b>${esc(p.brand)} — ${esc(p.name)}</b>\n${esc(p.volume)} · ${money(p.price)}${
              p.old_price > p.price ? ` <s>${money(p.old_price)}</s>` : ''
            }${p.stock <= 0 ? ' · нет в наличии' : ''}`
        )
        .join('\n\n');
    return call('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', reply_markup: siteKeyboard() });
  }

  async function sendContacts(chatId) {
    const s = getSettings();
    const text = [
      `💎 <b>${esc(s.store_name)}</b>`,
      `📞 ${esc(s.phone)}`,
      `📍 ${esc(s.address)}`,
      `🕒 ${esc(s.work_hours)}`,
      s.instagram ? `📸 instagram.com/${esc(s.instagram)}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return call('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true });
  }

  async function handleMessage(msg) {
    const chatId = msg.chat.id;
    const text = (msg.text || '').trim();
    const [cmd, ...args] = text.split(/\s+/);
    const command = cmd.split('@')[0].toLowerCase();

    switch (command) {
      case '/start':
        return call('sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text:
            `Assalomu alaykum, ${esc(msg.from?.first_name || '')}! 🌸\n` +
            `Добро пожаловать в <b>Muxsinzada Perfumes</b> — бутик оригинальной парфюмерии.\n\n` +
            `/catalog — каталог ароматов\n/contacts — контакты`,
          reply_markup: siteKeyboard(),
        });
      case '/catalog':
        return sendCatalog(chatId);
      case '/contacts':
        return sendContacts(chatId);
      case '/admin': {
        // Удаляем сообщение с паролем, чтобы он не остался в чате
        safe(call('deleteMessage', { chat_id: chatId, message_id: msg.message_id }));
        const given = Buffer.from(args.join(' '));
        const real = Buffer.from(adminPassword || '');
        const ok = real.length > 0 && given.length === real.length && crypto.timingSafeEqual(given, real);
        if (!ok) return call('sendMessage', { chat_id: chatId, text: '⛔ Неверный пароль.' });
        const name = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || msg.chat.title || '';
        db.prepare('INSERT OR REPLACE INTO admins (chat_id, name) VALUES (?, ?)').run(chatId, name);
        return call('sendMessage', {
          chat_id: chatId,
          text: '👑 Готово! Этот чат будет получать уведомления о заказах.\n\n/orders — последние заказы\n/stats — статистика\n/logout — отключить уведомления',
        });
      }
      case '/logout':
        db.prepare('DELETE FROM admins WHERE chat_id = ?').run(chatId);
        return call('sendMessage', { chat_id: chatId, text: 'Уведомления отключены.' });
      case '/orders': {
        if (!isAdmin(chatId)) return;
        const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 10').all().map(rowToOrder);
        if (!rows.length) return call('sendMessage', { chat_id: chatId, text: 'Заказов пока нет.' });
        const t = rows
          .map((o) => `<b>${o.code}</b> · ${STATUS_LABEL[o.status]} · ${money(o.total)}\n${esc(o.name)} · ${esc(o.phone)}`)
          .join('\n\n');
        return call('sendMessage', { chat_id: chatId, text: t, parse_mode: 'HTML' });
      }
      case '/stats': {
        if (!isAdmin(chatId)) return;
        const s = db
          .prepare(
            `SELECT COUNT(*) AS n,
              COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total END), 0) AS revenue,
              SUM(status = 'new') AS fresh,
              SUM(date(created_at) = date('now')) AS today
             FROM orders`
          )
          .get();
        return call('sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text: `📊 <b>Статистика</b>\n\nВсего заказов: <b>${s.n}</b>\nСегодня: <b>${s.today || 0}</b>\nНовых: <b>${s.fresh || 0}</b>\nВыручка: <b>${money(s.revenue)}</b>`,
        });
      }
      default:
        if (msg.chat.type === 'private' && !isAdmin(chatId)) {
          return call('sendMessage', {
            chat_id: chatId,
            text: 'Спасибо за сообщение! Чтобы оформить заказ, откройте каталог: /catalog\nBuyurtma uchun: /catalog',
            reply_markup: siteKeyboard(),
          });
        }
    }
  }

  async function handleCallback(cb, setStatus) {
    const chatId = cb.message?.chat?.id;
    const m = /^st:(\d+):(\w+)$/.exec(cb.data || '');
    if (!m || !isAdmin(chatId) || !STATUSES.includes(m[2])) {
      return call('answerCallbackQuery', { callback_query_id: cb.id, text: 'Нет доступа' });
    }
    const order = setStatus(Number(m[1]), m[2]);
    await call('answerCallbackQuery', {
      callback_query_id: cb.id,
      text: order ? `Статус: ${STATUS_LABEL[m[2]]}` : 'Заказ не найден',
    });
  }

  async function poll(setStatus) {
    while (running) {
      try {
        const updates = await call('getUpdates', {
          offset,
          timeout: 30,
          allowed_updates: ['message', 'callback_query'],
        });
        for (const u of updates) {
          offset = u.update_id + 1;
          try {
            if (u.message) await handleMessage(u.message);
            else if (u.callback_query) await handleCallback(u.callback_query, setStatus);
          } catch (e) {
            console.warn('[telegram] update error:', e.message);
          }
        }
      } catch (e) {
        if (e.code === 401) {
          console.error('[telegram] Неверный токен бота — бот отключён.');
          running = false;
          return;
        }
        if (e.code === 409) console.warn('[telegram] Бот уже запущен в другом месте (409).');
        else if (e.name !== 'TimeoutError') console.warn('[telegram] polling:', e.message);
        await new Promise((r) => setTimeout(r, 5000));
      }
    }
  }

  async function start(setStatus) {
    if (!enabled) {
      console.log('[telegram] TELEGRAM_BOT_TOKEN не задан — бот отключён.');
      return;
    }
    try {
      me = await call('getMe');
      await safe(call('deleteWebhook', { drop_pending_updates: false }));
      await safe(
        call('setMyCommands', {
          commands: [
            { command: 'start', description: 'Начать / Boshlash' },
            { command: 'catalog', description: 'Каталог ароматов' },
            { command: 'contacts', description: 'Контакты' },
          ],
        })
      );
      if (isHttps) {
        await safe(
          call('setChatMenuButton', {
            menu_button: { type: 'web_app', text: 'Магазин', web_app: { url: siteUrl } },
          })
        );
      }
      console.log(`[telegram] Бот @${me.username} запущен.`);
      running = true;
      poll(setStatus);
    } catch (e) {
      console.error('[telegram] Не удалось запустить бота:', e.message);
    }
  }

  return {
    start,
    stop: () => (running = false),
    notifyNewOrder: (o) => safe(notifyNewOrder(o)),
    notifyMessage: (m) => safe(notifyMessage(m)),
    onStatusChanged: (o) => safe(onStatusChanged(o)),
    info: () => ({
      enabled,
      running,
      username: me?.username || null,
      admins: db.prepare('SELECT chat_id, name, created_at FROM admins').all(),
      miniApp: isHttps,
    }),
  };
}
