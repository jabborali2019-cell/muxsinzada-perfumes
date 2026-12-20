(() => {
  'use strict';

  /* ======================= i18n ======================= */
  const I18N = {
    ru: {
      'nav.catalog': 'Каталог', 'nav.about': 'О нас', 'nav.contacts': 'Контакты',
      'hero.eyebrow': 'Бутик оригинальной парфюмерии',
      'hero.text': 'Ароматы, которые рассказывают вашу историю. Только оригинал, бережная упаковка и доставка по всему Узбекистану.',
      'hero.cta': 'Выбрать аромат', 'hero.s1': 'оригинал', 'hero.s2': 'ароматов', 'hero.s3': 'поддержка',
      'catalog.eyebrow': 'Коллекция', 'catalog.title': 'Наши ароматы', 'catalog.search': 'Поиск аромата или бренда', 'catalog.empty': 'Ничего не найдено',
      'cat.all': 'Все', 'cat.women': 'Женские', 'cat.men': 'Мужские', 'cat.unisex': 'Унисекс',
      'f1.t': '100% оригинал', 'f1.d': 'Только сертифицированная продукция от официальных поставщиков.',
      'f2.t': 'Быстрая доставка', 'f2.d': 'По Ташкенту — в день заказа, по Узбекистану — 1–3 дня.',
      'f3.t': 'Подарочная упаковка', 'f3.d': 'Элегантная упаковка и открытка — бесплатно к каждому заказу.',
      'f4.t': 'Консультация', 'f4.d': 'Поможем подобрать аромат под ваш характер и случай.',
      'about.eyebrow': 'О бутике', 'about.title': 'Искусство аромата',
      'about.p1': 'Muxsinzada Perfumes — это место, где парфюмерия становится искусством. Мы отбираем лучшие ароматы мировых домов, чтобы каждый нашёл свой неповторимый шлейф.',
      'about.p2': 'Тысячи довольных клиентов в Instagram доверяют нам свой выбор. Присоединяйтесь!',
      'about.cta': 'Смотреть Instagram',
      'contacts.eyebrow': 'Свяжитесь с нами', 'contacts.title': 'Контакты', 'contacts.phone': 'Телефон', 'contacts.address': 'Адрес', 'contacts.hours': 'Время работы', 'contacts.formTitle': 'Напишите нам',
      'form.name': 'Имя', 'form.phone': 'Телефон', 'form.message': 'Сообщение', 'form.send': 'Отправить', 'form.address': 'Адрес доставки', 'form.comment': 'Комментарий',
      'footer.rights': 'Все права защищены.',
      'cart.title': 'Корзина', 'cart.delivery': 'Доставка', 'cart.total': 'Итого', 'cart.checkout': 'Оформить заказ', 'cart.empty': 'Корзина пуста', 'cart.free': 'Бесплатно', 'cart.remove': 'Удалить',
      'checkout.title': 'Оформление заказа', 'checkout.submit': 'Подтвердить заказ', 'checkout.ok': 'Спасибо за заказ!', 'checkout.okText': 'Номер вашего заказа', 'checkout.okHint': 'Мы свяжемся с вами в ближайшее время.', 'checkout.continue': 'Продолжить покупки',
      'p.add': 'В корзину', 'p.added': 'Добавлено в корзину', 'p.out': 'Нет в наличии', 'p.new': 'Хит', 'p.notes': 'Ноты аромата', 'p.sale': 'Скидка', 'intro.skip': 'Нажмите, чтобы войти', 'why.eyebrow': 'Почему Muxsinzada', 'why.title': 'Сила, которая оставляет след',
      'msg.sent': 'Сообщение отправлено!', 'msg.fill': 'Заполните обязательные поля', 'msg.error': 'Ошибка. Попробуйте ещё раз',
    },
    uz: {
      'nav.catalog': 'Katalog', 'nav.about': 'Biz haqimizda', 'nav.contacts': 'Aloqa',
      'hero.eyebrow': 'Original parfyumeriya butiki',
      'hero.text': 'Sizning hikoyangizni so‘zlab beruvchi ifor. Faqat original, chiroyli qadoq va butun O‘zbekiston bo‘ylab yetkazib berish.',
      'hero.cta': 'Ifor tanlash', 'hero.s1': 'original', 'hero.s2': 'ifor', 'hero.s3': 'qo‘llab-quvvatlash',
      'catalog.eyebrow': 'Kolleksiya', 'catalog.title': 'Bizning iforlar', 'catalog.search': 'Ifor yoki brend qidirish', 'catalog.empty': 'Hech narsa topilmadi',
      'cat.all': 'Barchasi', 'cat.women': 'Ayollar', 'cat.men': 'Erkaklar', 'cat.unisex': 'Uniseks',
      'f1.t': '100% original', 'f1.d': 'Faqat rasmiy yetkazib beruvchilardan sertifikatlangan mahsulotlar.',
      'f2.t': 'Tez yetkazib berish', 'f2.d': 'Toshkent bo‘ylab — buyurtma kuni, O‘zbekiston bo‘ylab — 1–3 kun.',
      'f3.t': 'Sovg‘a qadog‘i', 'f3.d': 'Har bir buyurtmaga nafis qadoq va otkritka — bepul.',
      'f4.t': 'Maslahat', 'f4.d': 'Xarakteringiz va vaziyatga mos iforni tanlashga yordam beramiz.',
      'about.eyebrow': 'Butik haqida', 'about.title': 'Ifor san’ati',
      'about.p1': 'Muxsinzada Perfumes — parfyumeriya san’atga aylanadigan joy. Har kim o‘z betakror iforini topishi uchun jahon uylarining eng yaxshi iforlarini tanlaymiz.',
      'about.p2': 'Instagramdagi minglab mamnun mijozlar bizga ishonadi. Bizga qo‘shiling!',
      'about.cta': 'Instagramni ko‘rish',
      'contacts.eyebrow': 'Biz bilan bog‘laning', 'contacts.title': 'Aloqa', 'contacts.phone': 'Telefon', 'contacts.address': 'Manzil', 'contacts.hours': 'Ish vaqti', 'contacts.formTitle': 'Bizga yozing',
      'form.name': 'Ism', 'form.phone': 'Telefon', 'form.message': 'Xabar', 'form.send': 'Yuborish', 'form.address': 'Yetkazish manzili', 'form.comment': 'Izoh',
      'footer.rights': 'Barcha huquqlar himoyalangan.',
      'cart.title': 'Savat', 'cart.delivery': 'Yetkazib berish', 'cart.total': 'Jami', 'cart.checkout': 'Buyurtma berish', 'cart.empty': 'Savat bo‘sh', 'cart.free': 'Bepul', 'cart.remove': 'O‘chirish',
      'checkout.title': 'Buyurtmani rasmiylashtirish', 'checkout.submit': 'Buyurtmani tasdiqlash', 'checkout.ok': 'Buyurtmangiz uchun rahmat!', 'checkout.okText': 'Buyurtma raqami', 'checkout.okHint': 'Tez orada siz bilan bog‘lanamiz.', 'checkout.continue': 'Xaridni davom ettirish',
      'p.add': 'Savatga', 'p.added': 'Savatga qo‘shildi', 'p.out': 'Mavjud emas', 'p.new': 'Xit', 'p.notes': 'Ifor notalari', 'p.sale': 'Chegirma', 'intro.skip': 'Kirish uchun bosing', 'why.eyebrow': 'Nega Muxsinzada', 'why.title': 'Iz qoldiradigan kuch',
      'msg.sent': 'Xabar yuborildi!', 'msg.fill': 'Majburiy maydonlarni to‘ldiring', 'msg.error': 'Xatolik. Qayta urinib ko‘ring',
    },
  };

  let lang = localStorage.getItem('mz_lang') || ((navigator.language || '').startsWith('uz') ? 'uz' : 'ru');
  const t = (k) => I18N[lang][k] ?? I18N.ru[k] ?? k;

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === lang));
    renderProducts();
    renderCart();
  }

  /* ======================= helpers ======================= */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n) => `${Number(n || 0).toLocaleString('ru-RU').replace(/ /g, ' ')} so‘m`;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  async function api(url, opts = {}) {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || t('msg.error'));
    return data;
  }

  function toast(msg, isError = false) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.toggle('is-error', isError);
    el.classList.add('is-show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('is-show'), 2800);
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt))));
    const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
  }
  const hexA = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };

  /** Заглушка без фото: логотип бутика на тёмном фоне (вместо нарисованного флакона). */
  const placeholder = () => `<img class="ph-logo" src="${esc(settings.logo || '/img/logo.svg')}" alt="">`;

  const media = (p) => (p.image ? `<img src="${esc(p.image)}" alt="${esc(p.brand)} ${esc(p.name)}" loading="lazy" decoding="async">` : placeholder());

  /* ======================= state ======================= */
  let settings = {};
  let products = [];
  let filter = 'all';
  let query = '';
  let cart = JSON.parse(localStorage.getItem('mz_cart') || '[]');
  const tg = () => window.Telegram?.WebApp;

  const saveCart = () => localStorage.setItem('mz_cart', JSON.stringify(cart));
  const byId = (id) => products.find((p) => p.id === id);

  /* ======================= settings ======================= */
  function applySettings(s) {
    settings = s;
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) {
      const r = document.documentElement.style;
      r.setProperty('--gold', s.accent);
      r.setProperty('--gold-light', shade(s.accent, 0.5));
      r.setProperty('--gold-dark', shade(s.accent, -0.35));
      r.setProperty('--line', hexA(s.accent, 0.18));
    }
    if (s.logo) $$('.js-logo').forEach((img) => (img.src = s.logo));
    if (s.hero_title) $('.js-hero-title').textContent = s.hero_title;
    if (s.hero_subtitle) $('.js-hero-subtitle').textContent = s.hero_subtitle;
    const ig = (s.instagram || 'muxsinzada_perfumes').replace(/^@/, '');
    $$('.js-instagram').forEach((a) => (a.href = `https://instagram.com/${encodeURIComponent(ig)}`));
    $$('.js-instagram-text').forEach((a) => (a.textContent = `@${ig}`));
    $('.js-phone').textContent = s.phone || '';
    $('.js-phone').href = `tel:${(s.phone || '').replace(/[^\d+]/g, '')}`;
    $('.js-address').textContent = s.address || '';
    $('.js-hours').textContent = s.work_hours || '';
    const tgName = (s.telegram || s.telegram_bot || '').replace(/^@/, '');
    if (tgName) {
      $('.js-tg-row').hidden = false;
      $('.js-telegram').href = `https://t.me/${encodeURIComponent(tgName)}`;
      $('.js-telegram').textContent = `@${tgName}`;
    }
    renderCart();
  }

  /* ======================= products ======================= */
  function filtered() {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (filter === 'all' || p.category === filter) &&
        (!q || `${p.name} ${p.brand} ${p.notes}`.toLowerCase().includes(q))
    );
  }

  function renderProducts() {
    const grid = $('#grid');
    if (!products.length && !renderProducts.loaded) return;
    const list = filtered();
    $('#empty').hidden = list.length > 0;
    grid.innerHTML = list
      .map((p, i) => {
        const sale = p.old_price > p.price;
        return `<article class="product" data-id="${p.id}" style="animation-delay:${Math.min(i, 8) * 70}ms;--tint:${hexA(p.color || '#c9a35a', 0.32)}">
          <div class="product__media${p.image ? ' has-photo' : ''}" data-open="${p.id}">
            <div class="badges">${p.featured ? `<span class="badge">${t('p.new')}</span>` : ''}${sale ? `<span class="badge badge--sale">−${Math.round((1 - p.price / p.old_price) * 100)}%</span>` : ''}</div>
            ${media(p)}
          </div>
          <div class="product__body">
            <span class="product__brand">${esc(p.brand)}</span>
            <h3 class="product__name" data-open="${p.id}">${esc(p.name)}</h3>
            <span class="product__vol">${esc(p.volume)}</span>
            <div class="product__foot">
              <div class="price"><b>${money(p.price)}</b>${sale ? `<s>${money(p.old_price)}</s>` : ''}</div>
              <button class="add-btn" data-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''} aria-label="${p.stock <= 0 ? t('p.out') : t('p.add')}" title="${p.stock <= 0 ? t('p.out') : t('p.add')}">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg>
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('');
    if (finePointer && !reduceMotion) $$('.product', grid).forEach(tilt);
  }

  function tilt(card) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
    });
    card.addEventListener('pointerleave', () => (card.style.transform = ''));
  }

  /* ===== 3D-ингредиенты нот: при открытии товара вылетают из флакона ===== */
  // Порядок важен: более точные ключи раньше общих («дубовый мох» раньше «дуб»).
  const NOTE_ART = [
    ['флёрдоранж', 'white_flower'], ['флердоранж', 'white_flower'], ['апельсин', 'tangerine'], ['мандарин', 'tangerine'],
    ['грейпфрут', 'tangerine'], ['лимон', 'lemon'], ['бергамот', 'lemon'], ['ананас', 'pineapple'], ['груш', 'pear'],
    ['яблок', 'green_apple'], ['дын', 'melon'], ['вишн', 'cherries'], ['смородин', 'blueberries'], ['личи', 'strawberry'],
    ['сухофрукт', 'grapes'], ['фрукт', 'grapes'], ['роза', 'rose'], ['жасмин', 'blossom'], ['ландыш', 'white_flower'],
    ['тубероз', 'tulip'], ['ирис', 'tulip'], ['фрези', 'cherry_blossom'], ['герань', 'hibiscus'], ['лаванд', 'hyacinth'],
    ['мят', 'herb'], ['шалфей', 'herb'], ['розмарин', 'herb'], ['табач', 'leaf_fluttering_in_wind'], ['мох', 'four_leaf_clover'],
    ['пачули', 'herb'], ['ветивер', 'herb'], ['ваниль', 'soft_ice_cream'], ['пралине', 'chocolate_bar'], ['какао', 'chocolate_bar'],
    ['кофе', 'hot_beverage'], ['миндал', 'chestnut'], ['тонка', 'chestnut'], ['орех', 'chestnut'], ['корица', 'ginger_root'],
    ['специ', 'ginger_root'], ['имбир', 'ginger_root'], ['кардамон', 'ginger_root'], ['шафран', 'hot_pepper'], ['перец', 'hot_pepper'],
    ['кедр', 'wood'], ['сандал', 'wood'], ['уд', 'wood'], ['дуб', 'wood'], ['берёз', 'wood'], ['берез', 'wood'], ['дерев', 'wood'],
    ['древес', 'wood'], ['мускус', 'bubbles'], ['амброксан', 'bubbles'], ['амбра', 'honey_pot'], ['смол', 'honey_pot'],
    ['бальзам', 'honey_pot'], ['ладан', 'honey_pot'], ['морск', 'water_wave'], ['коньяк', 'tumbler_glass'],
  ].map(([k, img]) => [new RegExp(`(^|[\\s-])${k}`, 'i'), img]);

  const splitNotes = (s) => String(s || '').split(/[·,;]/).map((n) => n.trim()).filter(Boolean);
  const noteArt = (note) => NOTE_ART.find(([re]) => re.test(note))?.[1] || '';
  const noteImg = (img) => `/img/notes/${img}.webp`;

  function aromaLayer(p) {
    const imgs = [...new Set(splitNotes(p.notes).map(noteArt).filter(Boolean))].slice(0, 7);
    if (!imgs.length) return { back: '', front: '' };
    const n = imgs.length;
    let back = '', front = '';
    imgs.forEach((img, i) => {
      // Две дуги по бокам флакона (слева/справа), чтобы не закрывать сам флакон; передний и задний план чередуются
      const side = i % 2 ? 1 : -1;
      const k = Math.floor(i / 2), perSide = Math.ceil((side < 0 ? n : n - 1) / 2) || 1;
      const a = (28 + (124 / Math.max(perSide - 1, 1)) * k + (perSide === 1 ? 62 : 0) + (Math.random() * 10 - 5)) * (Math.PI / 180);
      const isFront = (k + (side > 0 ? 1 : 0)) % 2 === 0;
      const x = side * Math.sin(a) * (isFront ? 36 : 40);
      const y = -Math.cos(a) * (isFront ? 30 : 36) + 2;
      const size = isFront ? 21 + Math.random() * 5 : 14 + Math.random() * 3;
      const style = [
        `--x:${x.toFixed(1)}`, `--y:${y.toFixed(1)}`, `--s:${size.toFixed(1)}`,
        `--z:${isFront ? 22 : 9}`, `--r:${(Math.random() * 50 - 25).toFixed(0)}deg`,
        `--sx:${(Math.random() * 90 + 40).toFixed(0)}deg`, `--d:${(0.08 + i * 0.07).toFixed(2)}s`,
        `--f:${(5 + Math.random() * 3).toFixed(1)}s`,
      ].join(';');
      const html = `<i class="aroma__item" style="${style}"><i class="aroma__par"><img src="${noteImg(img)}" alt="" draggable="false"></i></i>`;
      if (isFront) front += html; else back += html;
    });
    return {
      back: `<div class="aroma aroma--back" aria-hidden="true">${back}</div>`,
      front: `<div class="aroma aroma--front" aria-hidden="true"><i class="aroma__burst"></i>${front}</div>`,
    };
  }

  function notesChips(notes) {
    return splitNotes(notes).map((n) => {
      const img = noteArt(n);
      return `<span class="note-chip">${img ? `<img src="${noteImg(img)}" alt="">` : ''}${esc(n)}</span>`;
    }).join('');
  }

  // Параллакс: ингредиенты разной «глубины» смещаются за курсором / наклоном
  function aromaParallax(box) {
    if (!box || reduceMotion) return;
    box.addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect();
      box.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      box.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    box.addEventListener('pointerleave', () => { box.style.setProperty('--px', 0); box.style.setProperty('--py', 0); });
  }

  function openProduct(id) {
    const p = byId(id);
    if (!p) return;
    const sale = p.old_price > p.price;
    const aroma = aromaLayer(p);
    $('#pmContent').innerHTML = `
      <div class="pm__media${p.image ? ' has-photo' : ''}${aroma.front ? ' has-aroma' : ''}" style="--tint:${hexA(p.color || '#c9a35a', 0.35)}">${aroma.back}${media(p)}${aroma.front}</div>
      <div class="pm__body">
        <span class="product__brand">${esc(p.brand)}</span>
        <h3>${esc(p.name)}</h3>
        <span class="product__vol">${esc(p.volume)} · ${t('cat.' + p.category)}</span>
        ${p.description ? `<p>${esc(p.description)}</p>` : ''}
        ${p.notes ? `<div class="pm__notes"><small>${t('p.notes')}</small><div class="note-chips">${notesChips(p.notes)}</div></div>` : ''}
        <div class="pm__price"><b>${money(p.price)}</b>${sale ? `<s>${money(p.old_price)}</s>` : ''}</div>
        <button class="btn btn--gold btn--block" data-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
          <span>${p.stock <= 0 ? t('p.out') : t('p.add')}</span>
        </button>
      </div>`;
    aromaParallax($('#pmContent .pm__media'));
    openLayer('#productModal');
  }

  /* ======================= cart ======================= */
  function addToCart(id, sourceEl) {
    const p = byId(id);
    if (!p || p.stock <= 0) return;
    const item = cart.find((i) => i.id === id);
    if (item) item.qty = Math.min(item.qty + 1, p.stock, 20);
    else cart.push({ id, qty: 1 });
    saveCart();
    renderCart();
    flyToCart(sourceEl);
    tg()?.HapticFeedback?.impactOccurred('light');
    toast(`${p.name} — ${t('p.added')}`);
  }

  function flyToCart(el) {
    const btn = $('#cartBtn');
    if (!el || reduceMotion) return btn.classList.add('bump');
    const a = el.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'fly';
    dot.style.left = `${a.left + a.width / 2 - 8}px`;
    dot.style.top = `${a.top + a.height / 2 - 8}px`;
    document.body.appendChild(dot);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    dot.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.5}px, ${dy - 120}px) scale(1.4)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(.4)`, opacity: 0.4 },
      ],
      { duration: 800, easing: 'cubic-bezier(.5,0,.5,1)' }
    ).onfinish = () => {
      dot.remove();
      btn.classList.remove('bump');
      void btn.offsetWidth;
      btn.classList.add('bump');
    };
  }

  function cartLines() {
    return cart.map((i) => ({ ...i, p: byId(i.id) })).filter((i) => i.p);
  }

  function cartTotal() {
    const sub = cartLines().reduce((s, i) => s + i.p.price * i.qty, 0);
    const delivery = Number(settings.delivery_price || 0);
    return { sub, delivery, total: sub + (sub ? delivery : 0) };
  }

  function renderCart() {
    const lines = cartLines();
    const count = lines.reduce((s, i) => s + i.qty, 0);
    const c = $('#cartCount');
    c.textContent = count;
    c.classList.toggle('has-items', count > 0);
    const body = $('#cartItems');
    if (!lines.length) {
      body.innerHTML = `<div class="cart-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>${t('cart.empty')}</div>`;
    } else {
      body.innerHTML = lines
        .map(
          ({ p, qty }) => `<div class="cart-item">
            <div class="cart-item__img${p.image ? ' has-photo' : ''}">${p.image ? `<img src="${esc(p.image)}" alt="">` : placeholder()}</div>
            <div>
              <div class="cart-item__name">${esc(p.name)}</div>
              <div class="cart-item__meta">${esc(p.brand)} · ${esc(p.volume)}</div>
              <div class="qty"><button data-dec="${p.id}" aria-label="−">−</button><span>${qty}</span><button data-inc="${p.id}" aria-label="+">+</button></div>
            </div>
            <div class="cart-item__right"><b>${money(p.price * qty)}</b><button class="cart-item__remove" data-remove="${p.id}">${t('cart.remove')}</button></div>
          </div>`
        )
        .join('');
    }
    const { delivery, total } = cartTotal();
    $('#cartDelivery').textContent = delivery ? money(delivery) : t('cart.free');
    $('#cartTotal').textContent = money(total);
    $('#checkoutTotal').textContent = money(total);
    $('#checkoutBtn').disabled = !lines.length;
  }

  function changeQty(id, delta) {
    const item = cart.find((i) => i.id === id);
    const p = byId(id);
    if (!item || !p) return;
    item.qty = Math.max(0, Math.min(item.qty + delta, p.stock, 20));
    cart = cart.filter((i) => i.qty > 0);
    saveCart();
    renderCart();
  }

  /* ======================= layers ======================= */
  let openLayers = [];
  function openLayer(sel) {
    const el = $(sel);
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    $('#overlay').classList.add('is-open');
    document.body.classList.add('locked');
    openLayers.push(el);
    setTimeout(() => el.querySelector('[data-close]')?.focus({ preventScroll: true }), 50);
  }
  function closeTop() {
    const el = openLayers.pop();
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (!openLayers.length) {
      $('#overlay').classList.remove('is-open');
      document.body.classList.remove('locked');
    }
  }
  const closeAll = () => { while (openLayers.length) closeTop(); };

  /* ======================= forms ======================= */
  function validate(form, names) {
    let ok = true;
    for (const n of names) {
      const input = form.elements[n];
      const bad = n === 'phone' ? input.value.replace(/\D/g, '').length < 7 : input.value.trim().length < 2;
      input.closest('.field').classList.toggle('invalid', bad);
      if (bad) ok = false;
    }
    if (!ok) {
      toast(t('msg.fill'), true);
      tg()?.HapticFeedback?.notificationOccurred('error');
    }
    return ok;
  }

  async function submitCheckout(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validate(form, ['name', 'phone'])) return;
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(form));
      const res = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ ...data, items: cart.map(({ id, qty }) => ({ id, qty })), tgInitData: tg()?.initData || '' }),
      });
      localStorage.setItem('mz_customer', JSON.stringify({ name: data.name, phone: data.phone, address: data.address }));
      cart = [];
      saveCart();
      renderCart();
      $('#orderCode').textContent = res.code;
      form.hidden = true;
      $('#checkoutSuccess').hidden = false;
      tg()?.HapticFeedback?.notificationOccurred('success');
      loadProducts();
    } catch (err) {
      toast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  }

  async function submitContact(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validate(form, ['name', 'message'])) return;
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await api('/api/contact', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      form.reset();
      toast(t('msg.sent'));
    } catch (err) {
      toast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  }

  function openCheckout() {
    if (!cartLines().length) return;
    const form = $('#checkoutForm');
    form.hidden = false;
    $('#checkoutSuccess').hidden = true;
    const saved = JSON.parse(localStorage.getItem('mz_customer') || '{}');
    const tu = tg()?.initDataUnsafe?.user;
    if (!form.elements.name.value) form.elements.name.value = saved.name || [tu?.first_name, tu?.last_name].filter(Boolean).join(' ');
    if (!form.elements.phone.value) form.elements.phone.value = saved.phone || '';
    if (!form.elements.address.value) form.elements.address.value = saved.address || '';
    closeAll();
    openLayer('#checkoutModal');
  }

  /* ======================= animations ======================= */
  function particles() {
    const canvas = $('#particles');
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    let w, h, dots, dpr;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, (w * h) / 14000));
      dots = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + 0.3,
        vx: (Math.random() - 0.5) * 0.15, vy: -Math.random() * 0.35 - 0.05, a: Math.random() * Math.PI * 2,
      }));
    };
    resize();
    addEventListener('resize', resize, { passive: true });
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
    const color = getComputedStyle(document.documentElement).getPropertyValue('--gold-light').trim() || '#ffffff';
    (function frame() {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy; d.a += 0.02;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        ctx.globalAlpha = 0.18 + Math.sin(d.a) * 0.18 + 0.18;
        ctx.fillStyle = color;
        ctx.beginPath();
        const k = d.r * 1.5;
        ctx.moveTo(d.x, d.y - k); ctx.lineTo(d.x + k, d.y); ctx.lineTo(d.x, d.y + k); ctx.lineTo(d.x - k, d.y); ctx.closePath();
        ctx.fill();
      }
    })();
  }

  function reveals() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('is-visible'));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 90}ms`;
      io.observe(el);
    });
  }

  function counters() {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const end = Number(e.target.dataset.count);
      const start = performance.now();
      const dur = reduceMotion ? 1 : 1800;
      (function step(now) {
        const k = Math.min(1, (now - start) / dur);
        e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      })(start);
    }));
    $$('[data-count]').forEach((el) => io.observe(el));
  }

  function headerOnScroll() {
    const header = $('#header');
    let last = 0;
    addEventListener('scroll', () => {
      const y = scrollY;
      header.classList.toggle('is-scrolled', y > 20);
      header.classList.toggle('is-hidden', y > 400 && y > last && !$('#nav').classList.contains('is-open'));
      last = y;
    }, { passive: true });
  }

  function parallax() {
    if (reduceMotion || !finePointer) return;
    const bottle = $('#heroBottle');
    const glow = $('.cursor-glow');
    addEventListener('pointermove', (e) => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      bottle.style.transform = `translate(${x * -24}px, ${y * -18}px) rotateY(${x * 14}deg)`;
    }, { passive: true });
  }

  function ripple(e) {
    const btn = e.target.closest('.btn');
    if (!btn || reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const s = Math.max(r.width, r.height);
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    btn.appendChild(span);
    setTimeout(() => span.remove(), 700);
  }

  /* ======================= events ======================= */
  function bind() {
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-add],[data-open],[data-inc],[data-dec],[data-remove],[data-close],[data-filter],[data-lang]');
      ripple(e);
      if (!el) return;
      const d = el.dataset;
      if (d.add) addToCart(Number(d.add), el);
      else if (d.open) openProduct(Number(d.open));
      else if (d.inc) changeQty(Number(d.inc), 1);
      else if (d.dec) changeQty(Number(d.dec), -1);
      else if (d.remove) changeQty(Number(d.remove), -999);
      else if ('close' in d) closeTop();
      else if (d.filter) {
        filter = d.filter;
        $$('[data-filter]').forEach((c) => c.classList.toggle('is-active', c === el));
        renderProducts();
      } else if (d.lang) {
        lang = d.lang;
        localStorage.setItem('mz_lang', lang);
        applyLang();
      }
    });

    $('#overlay').addEventListener('click', closeAll);
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) closeTop(); }));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTop(); });

    $('#cartBtn').addEventListener('click', () => openLayer('#drawer'));
    $('#checkoutBtn').addEventListener('click', openCheckout);
    $('#checkoutForm').addEventListener('submit', submitCheckout);
    $('#contactForm').addEventListener('submit', submitContact);
    $('#search').addEventListener('input', (e) => { query = e.target.value; renderProducts(); });

    const burger = $('#burger');
    const nav = $('#nav');
    const toggleNav = (open) => {
      nav.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('locked', open);
    };
    burger.addEventListener('click', () => toggleNav(!nav.classList.contains('is-open')));
    $$('a', nav).forEach((a) => a.addEventListener('click', () => toggleNav(false)));
  }

  /* ======================= Telegram Mini App ======================= */
  function initTelegram() {
    const app = tg();
    if (!app) {
      // Скрипт Telegram грузится асинхронно и не задерживает вступление
      document.getElementById('tgScript')?.addEventListener('load', () => tg() && initTelegram(), { once: true });
      return;
    }
    if (!app.initData) return;
    app.ready();
    app.expand();
    try {
      app.setHeaderColor('#0b0a09');
      app.setBackgroundColor('#0b0a09');
    } catch {}
    document.body.classList.add('in-telegram');
  }

  /* ======================= init ======================= */
  async function loadProducts() {
    try {
      products = await api('/api/products');
      renderProducts.loaded = true;
      cart = cart.filter((i) => byId(i.id));
      renderProducts();
      renderCart();
    } catch (e) {
      toast(e.message, true);
    }
  }

  async function init() {
    $('#year').textContent = new Date().getFullYear();
    bind();
    applyLang();
    headerOnScroll();
    parallax();
    counters();
    initTelegram();
    oceanVideo();
    const introDone = playIntro();

    const [s] = await Promise.allSettled([api('/api/settings'), loadProducts()]);
    if (s.status === 'fulfilled') applySettings(s.value);

    await introDone;
    leaveIntro();
    particles();
    reveals();
  }

  /* ======================= Видео-фон ======================= */
  function oceanVideo() {
    const v = $('#oceanVideo');
    if (!v || reduceMotion || !('IntersectionObserver' in window)) return;
    // Видео грузится и играет только когда блок на экране — экономит трафик на телефонах
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { rootMargin: '250px 0px' }).observe(v);
  }

  /* ======================= Intro ======================= */
  function playIntro() {
    const el = $('#intro');
    if (!el) return Promise.resolve();
    if (reduceMotion) {
      el.remove();
      return Promise.resolve();
    }
    const seen = sessionStorage.getItem('mz_intro');
    if (seen) el.classList.add('intro--short');
    const name = $('.intro__name', el);
    name.setAttribute('aria-label', name.textContent.trim());
    name.innerHTML = [...name.textContent.trim()].map((ch, i) => `<span style="--i:${i}" aria-hidden="true">${esc(ch)}</span>`).join('');
    $$('[data-draw]', el).forEach((p) => p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2));
    document.body.classList.add('intro-lock');
    requestAnimationFrame(() => el.classList.add('is-ready'));
    try { sessionStorage.setItem('mz_intro', '1'); } catch {}
    const duration = seen ? 1750 : 4000;
    return new Promise((resolve) => {
      const done = () => resolve();
      el.addEventListener('pointerdown', done, { once: true });
      addEventListener('keydown', done, { once: true });
      setTimeout(done, duration);
    });
  }

  function leaveIntro() {
    const el = $('#intro');
    if (!el || el.classList.contains('is-leaving')) return;
    el.classList.add('is-leaving');
    document.body.classList.remove('intro-lock');
    setTimeout(() => el.remove(), 1800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(leaveIntro, 9000);
})();
