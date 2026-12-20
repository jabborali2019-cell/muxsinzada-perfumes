(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n) => `${Number(n || 0).toLocaleString('ru-RU').replace(/ /g, ' ')} so‘m`;
  const short = (n) => (n >= 1e9 ? `${+(n / 1e9).toFixed(1)} млрд` : n >= 1e6 ? `${+(n / 1e6).toFixed(1)} млн` : n >= 1e3 ? `${Math.round(n / 1e3)} тыс` : String(n));
  const fmtDate = (s) => new Date(`${s.replace(' ', 'T')}Z`).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  const STATUS = {
    new: 'Новый', confirmed: 'Подтверждён', shipped: 'Отправлен', delivered: 'Доставлен', cancelled: 'Отменён',
  };
  const CAT = { women: 'Женский', men: 'Мужской', unisex: 'Унисекс' };
  const TITLES = { overview: 'Обзор', orders: 'Заказы', products: 'Товары', settings: 'Настройки' };

  let token = localStorage.getItem('mz_admin') || '';
  let view = 'overview';
  let orderStatus = '';
  let products = [];
  let lastNew = null;

  /* ---------------- api ---------------- */
  async function api(url, opts = {}) {
    const isForm = opts.body instanceof FormData;
    const res = await fetch(url, {
      ...opts,
      headers: { ...(isForm ? {} : { 'Content-Type': 'application/json' }), Authorization: `Bearer ${token}` },
    });
    if (res.status === 401 && !url.endsWith('/login')) {
      logout();
      throw new Error('Сессия истекла');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    return data;
  }

  function toast(msg, err = false) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.toggle('is-error', err);
    el.classList.add('is-show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt))));
    return `#${((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1)}`;
  }
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  const bottle = () => '<img class="ph-logo" src="/img/logo.svg" alt="">';

  /* ---------------- auth ---------------- */
  function showLogin() {
    $('#app').hidden = true;
    $('#login').hidden = false;
  }
  function logout() {
    token = '';
    localStorage.removeItem('mz_admin');
    showLogin();
  }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    $('#loginError').textContent = '';
    try {
      const res = await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: e.target.password.value }) });
      token = res.token;
      localStorage.setItem('mz_admin', token);
      e.target.reset();
      start();
    } catch (err) {
      $('#loginError').textContent = err.message;
      const card = $('.login__card');
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
    } finally {
      btn.disabled = false;
    }
  });
  $('#logoutBtn').addEventListener('click', logout);

  /* ---------------- navigation ---------------- */
  function go(v) {
    view = v;
    $$('[data-view]').forEach((el) => el.classList.toggle('is-active', el.dataset.view === v));
    $('#viewTitle').textContent = TITLES[v];
    scrollTo({ top: 0, behavior: 'smooth' });
    load();
  }
  $$('.nav-item[data-view], .bottom-nav [data-view]').forEach((b) => b.addEventListener('click', () => go(b.dataset.view)));
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (g) go(g.dataset.goto);
  });
  $('#refreshBtn').addEventListener('click', (e) => {
    const b = e.currentTarget;
    b.classList.remove('spin');
    void b.offsetWidth;
    b.classList.add('spin');
    load();
  });

  function load() {
    if (view === 'overview') return loadOverview();
    if (view === 'orders') return loadOrders();
    if (view === 'products') return loadProducts();
    if (view === 'settings') return loadSettings();
  }

  /* ---------------- overview ---------------- */
  function countUp(el, end, fmt) {
    const start = performance.now();
    const from = Number(el.dataset.v || 0);
    el.dataset.v = end;
    (function step(now) {
      const k = Math.min(1, (now - start) / 1200);
      el.textContent = fmt(Math.round(from + (end - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    })(start);
  }

  function setNewBadge(n) {
    for (const id of ['#newBadge', '#newBadgeM']) {
      const b = $(id);
      b.hidden = !n;
      b.textContent = n;
    }
    if (lastNew !== null && n > lastNew) {
      toast('🔔 Новый заказ!');
      chime();
    }
    lastNew = n;
  }

  function chime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [880, 1320].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = f;
        o.type = 'sine';
        g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.15);
        g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + i * 0.15 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.15 + 0.5);
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.15);
        o.stop(ctx.currentTime + i * 0.15 + 0.5);
      });
    } catch {}
  }

  async function loadOverview() {
    let s;
    try { s = await api('/api/admin/stats'); } catch (e) { return toast(e.message, true); }
    countUp($('#kRevenue'), s.totals.revenue, money);
    countUp($('#kOrders'), s.totals.orders, String);
    countUp($('#kNew'), s.totals.fresh, String);
    countUp($('#kAvg'), s.totals.avg_check, money);
    $('#kToday').textContent = `сегодня: ${s.totals.today}`;
    $('#kProducts').textContent = `товаров: ${s.products.total}${s.products.low ? ` · мало: ${s.products.low}` : ''}`;
    setNewBadge(s.totals.fresh);
    renderChart(s.days);
    renderStatusBars(s.byStatus, s.totals.orders);

    $('#recentOrders').innerHTML = s.recent.length
      ? s.recent.map((o) => `<div class="mini">
          <div class="mini__avatar">${esc(o.name.trim()[0] || '?').toUpperCase()}</div>
          <div class="mini__main"><b>${esc(o.name)}</b><small>${o.code} · ${fmtDate(o.created_at)}</small></div>
          <div class="mini__end"><b>${money(o.total)}</b><span class="tag tag--${o.status}">${STATUS[o.status]}</span></div>
        </div>`).join('')
      : '<div class="empty-state">Заказов пока нет — они появятся здесь и в Telegram</div>';

    $('#topProducts').innerHTML = s.top.length
      ? s.top.map((p, i) => `<div class="mini">
          <div class="mini__avatar">${i + 1}</div>
          <div class="mini__main"><b>${esc(p.name)}</b><small>${esc(p.brand)}</small></div>
          <div class="mini__end"><b>${p.qty} шт</b><small class="mini__main"><small>${money(p.revenue)}</small></small></div>
        </div>`).join('')
      : '<div class="empty-state">Нет продаж</div>';

    $('#messagesList').innerHTML = s.messages.length
      ? s.messages.map((m) => `<div class="mini">
          <div class="mini__avatar">✉</div>
          <div class="mini__main"><b>${esc(m.name)} ${m.phone ? `· <a href="tel:${esc(m.phone)}">${esc(m.phone)}</a>` : ''}</b><div class="mini__msg">${esc(m.message)}</div><small>${fmtDate(m.created_at)}</small></div>
          <button class="order__del" data-del-msg="${m.id}" aria-label="Удалить">✕</button>
        </div>`).join('')
      : '<div class="empty-state">Сообщений нет</div>';
  }

  $('#messagesList').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-del-msg]');
    if (!b) return;
    await api(`/api/admin/messages/${b.dataset.delMsg}`, { method: 'DELETE' }).catch((er) => toast(er.message, true));
    loadOverview();
  });

  function renderChart(days) {
    const box = $('#chart');
    const W = box.clientWidth || 600;
    const H = box.clientHeight || 260;
    const pad = { l: 56, r: 12, t: 16, b: 28 };
    const iw = W - pad.l - pad.r;
    const ih = H - pad.t - pad.b;
    const max = Math.max(...days.map((d) => d.revenue), 1e6);
    // «Красивый» шаг шкалы: 1, 2, 2.5, 5 × 10^k, четыре деления
    const raw = max / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const tickStep = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    const top = tickStep * 4;
    const x = (i) => pad.l + (iw * i) / (days.length - 1);
    const y = (v) => pad.t + ih - (v / top) * ih;
    const pts = days.map((d, i) => [x(i), y(d.revenue)]);
    const path = pts.map((p, i) => {
      if (!i) return `M${p[0]},${p[1]}`;
      const prev = pts[i - 1];
      const cx = (prev[0] + p[0]) / 2;
      return `C${cx},${prev[1]} ${cx},${p[1]} ${p[0]},${p[1]}`;
    }).join(' ');
    const area = `${path} L${x(days.length - 1)},${pad.t + ih} L${pad.l},${pad.t + ih} Z`;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => top * k);
    const labelEvery = W < 480 ? 3 : 2;
    const dayLabel = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Выручка по дням за 14 дней">
      <defs><linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--gold);stop-opacity:.35"/><stop offset="1" style="stop-color:var(--gold);stop-opacity:0"/></linearGradient></defs>
      ${ticks.map((v) => `<line class="grid-line" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-label" x="${pad.l - 10}" y="${y(v) + 4}" text-anchor="end">${short(v)}</text>`).join('')}
      ${days.map((d, i) => (i % labelEvery === (days.length - 1) % labelEvery ? `<text class="axis-label" x="${x(i)}" y="${H - 6}" text-anchor="middle">${dayLabel(d.day)}</text>` : '')).join('')}
      <path class="area" d="${area}" fill="url(#areaG)"/>
      <path class="line" d="${path}"/>
      <line class="cross" id="cross" y1="${pad.t}" y2="${pad.t + ih}" x1="-10" x2="-10" opacity="0"/>
      <circle class="dot" id="dot" r="5" cx="-10" cy="-10" opacity="0"/>
      <rect x="${pad.l}" y="${pad.t}" width="${iw}" height="${ih}" fill="transparent" id="hit"/>
    </svg><div class="tooltip" id="tip" style="opacity:0"></div>`;

    const line = $('.line', box);
    line.style.setProperty('--len', line.getTotalLength());

    const hit = $('#hit', box), cross = $('#cross', box), dot = $('#dot', box), tip = $('#tip', box);
    const show = (clientX) => {
      const r = box.getBoundingClientRect();
      const sx = ((clientX - r.left) / r.width) * W;
      const i = Math.max(0, Math.min(days.length - 1, Math.round(((sx - pad.l) / iw) * (days.length - 1))));
      const [px, py] = pts[i];
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('opacity', 1);
      dot.setAttribute('cx', px); dot.setAttribute('cy', py); dot.setAttribute('opacity', 1);
      tip.innerHTML = `<b>${money(days[i].revenue)}</b><span>${dayLabel(days[i].day)} · заказов: ${days[i].orders}</span>`;
      tip.style.left = `${Math.max(70, Math.min(r.width - 70, (px / W) * r.width))}px`;
      tip.style.top = `${(py / H) * r.height}px`;
      tip.style.opacity = 1;
    };
    const hide = () => { cross.setAttribute('opacity', 0); dot.setAttribute('opacity', 0); tip.style.opacity = 0; };
    hit.addEventListener('pointermove', (e) => show(e.clientX));
    hit.addEventListener('pointerdown', (e) => show(e.clientX));
    hit.addEventListener('pointerleave', hide);

    $('#chartTable').innerHTML = `<table><thead><tr><th>День</th><th>Заказов</th><th>Выручка</th></tr></thead><tbody>${days
      .slice().reverse().map((d) => `<tr><td>${dayLabel(d.day)}</td><td>${d.orders}</td><td>${money(d.revenue)}</td></tr>`).join('')}</tbody></table>`;
    renderChart.last = days;
  }

  $('#chartTableBtn').addEventListener('click', (e) => {
    const tbl = $('#chartTable');
    const show = tbl.hidden;
    tbl.hidden = !show;
    $('#chart').hidden = show;
    e.currentTarget.textContent = show ? 'График' : 'Таблица';
  });
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => renderChart.last && view === 'overview' && renderChart(renderChart.last), 200);
  });

  function renderStatusBars(by, total) {
    const max = Math.max(...Object.values(by), 1);
    $('#statusBars').innerHTML = Object.keys(STATUS).map((s) => `
      <div class="sbar">
        <div class="sbar__top"><span class="tag tag--${s}">${STATUS[s]}</span><b>${by[s]}${total ? ` <small class="muted">· ${Math.round((by[s] / total) * 100)}%</small>` : ''}</b></div>
        <div class="sbar__track"><div class="sbar__fill" style="background:var(--st-${s})" data-w="${(by[s] / max) * 100}"></div></div>
      </div>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.sbar__fill').forEach((f) => (f.style.width = `${f.dataset.w}%`))));
  }

  /* ---------------- orders ---------------- */
  async function loadOrders() {
    const list = $('#ordersList');
    if (!list.children.length) list.innerHTML = '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
    const q = $('#orderSearch').value.trim();
    let orders;
    try {
      orders = await api(`/api/admin/orders?status=${orderStatus}&q=${encodeURIComponent(q)}`);
    } catch (e) { return toast(e.message, true); }
    list.innerHTML = orders.length
      ? orders.map((o, i) => `<article class="order ${o.status === 'new' ? 'order--new' : ''}" style="animation-delay:${Math.min(i, 10) * 40}ms">
          <div class="order__head"><div><div class="order__code">${o.code}</div><div class="order__date">${fmtDate(o.created_at)}</div></div><span class="tag tag--${o.status}">${STATUS[o.status]}</span></div>
          <div class="order__customer">
            <b>${esc(o.name)}</b>
            <a href="tel:${esc(o.phone.replace(/[^\d+]/g, ''))}">${esc(o.phone)}</a>
            ${o.address ? `<small>📍 ${esc(o.address)}</small>` : ''}
            ${o.comment ? `<small>💬 ${esc(o.comment)}</small>` : ''}
            ${o.tg_user_id ? `<span class="order__tg">✈ Заказ из Telegram</span>` : ''}
          </div>
          <ul class="order__items">${o.items.map((it) => `<li><span>${esc(it.brand)} ${esc(it.name)} · ${esc(it.volume)} × ${it.qty}</span><span>${money(it.price * it.qty)}</span></li>`).join('')}</ul>
          <div class="order__foot">
            <span class="order__total">${money(o.total)}</span>
            <div class="order__actions">
              <select class="status-select" data-status-for="${o.id}" aria-label="Статус">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${v}</option>`).join('')}</select>
              <button class="order__del" data-del-order="${o.id}" aria-label="Удалить заказ" title="Удалить">✕</button>
            </div>
          </div>
        </article>`).join('')
      : '<div class="empty-state">Заказов не найдено</div>';
  }

  $('#orderFilters').addEventListener('click', (e) => {
    const c = e.target.closest('[data-status]');
    if (!c) return;
    orderStatus = c.dataset.status;
    $$('#orderFilters .chip').forEach((x) => x.classList.toggle('is-active', x === c));
    loadOrders();
  });
  let os;
  $('#orderSearch').addEventListener('input', () => { clearTimeout(os); os = setTimeout(loadOrders, 300); });
  $('#ordersList').addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-status-for]');
    if (!sel) return;
    try {
      await api(`/api/admin/orders/${sel.dataset.statusFor}`, { method: 'PATCH', body: JSON.stringify({ status: sel.value }) });
      toast(`Статус: ${STATUS[sel.value]}`);
      loadOrders();
    } catch (er) { toast(er.message, true); }
  });
  $('#ordersList').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-del-order]');
    if (!b || !confirm('Удалить заказ навсегда?')) return;
    await api(`/api/admin/orders/${b.dataset.delOrder}`, { method: 'DELETE' }).catch((er) => toast(er.message, true));
    loadOrders();
  });

  /* ---------------- products ---------------- */
  async function loadProducts() {
    try { products = await api('/api/admin/products'); } catch (e) { return toast(e.message, true); }
    renderProducts();
  }
  function renderProducts() {
    const q = $('#productSearch').value.trim().toLowerCase();
    const list = products.filter((p) => !q || `${p.name} ${p.brand}`.toLowerCase().includes(q));
    $('#productsGrid').innerHTML = list.length
      ? list.map((p, i) => `<button class="pcard ${p.active ? '' : 'pcard--off'}" data-edit="${p.id}" style="animation-delay:${Math.min(i, 12) * 35}ms">
          <div class="pcard__flags">${p.featured ? '<span class="flag">Хит</span>' : ''}${!p.active ? '<span class="flag flag--off">Скрыт</span>' : ''}${p.stock <= 2 ? `<span class="flag flag--low">Остаток ${p.stock}</span>` : ''}</div>
          <div class="pcard__img${p.image ? ' has-photo' : ''}" style="--tint:${hexA(p.color || '#c9a35a', 0.3)}">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : bottle(p.color)}</div>
          <div class="pcard__body">
            <div class="pcard__brand">${esc(p.brand)}</div>
            <div class="pcard__name">${esc(p.name)}</div>
            <div class="pcard__row"><span>${esc(p.volume)} · ${CAT[p.category]}</span><b>${money(p.price)}</b></div>
          </div>
        </button>`).join('')
      : '<div class="empty-state">Товаров нет. Нажмите «Добавить аромат».</div>';
  }
  $('#productSearch').addEventListener('input', renderProducts);
  $('#productsGrid').addEventListener('click', (e) => {
    const c = e.target.closest('[data-edit]');
    if (c) openEditor(products.find((p) => p.id === Number(c.dataset.edit)));
  });
  $('#addProductBtn').addEventListener('click', () => openEditor(null));

  const pf = $('#productForm');
  function setImage(url) {
    pf.elements.image.value = url || '';
    $('#imgPreview').hidden = !url;
    $('#imgPh').hidden = Boolean(url);
    $('#imgClear').hidden = !url;
    if (url) $('#imgPreview').src = url;
  }
  function openEditor(p) {
    pf.reset();
    $('#productFormTitle').textContent = p ? 'Редактировать аромат' : 'Новый аромат';
    $('#deleteProductBtn').hidden = !p;
    const v = p || { category: 'unisex', volume: '100 ml', stock: 10, color: '#c9a35a', active: 1, featured: 0, price: '', old_price: '' };
    for (const k of ['id', 'name', 'brand', 'category', 'volume', 'price', 'old_price', 'stock', 'color', 'notes', 'description']) {
      if (pf.elements[k]) pf.elements[k].value = v[k] ?? '';
    }
    if (!v.old_price) pf.elements.old_price.value = '';
    pf.elements.featured.checked = Boolean(v.featured);
    pf.elements.active.checked = Boolean(v.active);
    setImage(v.image);
    openModal('#productModal');
  }

  async function uploadFile(file) {
    const fd = new FormData();
    fd.append('image', file);
    return (await api('/api/admin/upload', { method: 'POST', body: fd })).url;
  }

  const drop = $('#imgDrop');
  drop.addEventListener('click', (e) => { if (!e.target.closest('#imgClear')) $('#imgInput').click(); });
  $('#imgClear').addEventListener('click', () => setImage(''));
  async function handleImage(file) {
    if (!file) return;
    drop.classList.add('is-loading');
    try { setImage(await uploadFile(file)); } catch (e) { toast(e.message, true); }
    drop.classList.remove('is-loading');
  }
  $('#imgInput').addEventListener('change', (e) => handleImage(e.target.files[0]));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('is-over'); handleImage(e.dataTransfer.files[0]); });

  pf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(pf));
    data.featured = pf.elements.featured.checked;
    data.active = pf.elements.active.checked;
    const id = data.id;
    const btn = pf.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await api(id ? `/api/admin/products/${id}` : '/api/admin/products', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) });
      toast(id ? 'Сохранено' : 'Аромат добавлен ✨');
      closeModal();
      loadProducts();
    } catch (er) { toast(er.message, true); }
    btn.disabled = false;
  });
  $('#deleteProductBtn').addEventListener('click', async () => {
    if (!confirm('Удалить этот товар?')) return;
    await api(`/api/admin/products/${pf.elements.id.value}`, { method: 'DELETE' }).catch((er) => toast(er.message, true));
    closeModal();
    loadProducts();
  });

  /* ---------------- modal ---------------- */
  function openModal(sel) {
    $(sel).classList.add('is-open');
    $(sel).setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
  }
  function closeModal() {
    $$('.modal.is-open').forEach((m) => { m.classList.remove('is-open'); m.setAttribute('aria-hidden', 'true'); });
    document.body.classList.remove('locked');
  }
  $$('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) closeModal(); }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  /* ---------------- settings ---------------- */
  const sf = $('#settingsForm');
  function applyBrand(s) {
    if (s.logo) $$('.js-logo').forEach((i) => (i.src = s.logo));
    else $$('.js-logo').forEach((i) => (i.src = '/img/logo.svg'));
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) {
      const r = document.documentElement.style;
      r.setProperty('--gold', s.accent);
      r.setProperty('--gold-light', shade(s.accent, 0.5));
      r.setProperty('--gold-dark', shade(s.accent, -0.35));
      r.setProperty('--line', hexA(s.accent, 0.16));
    }
  }
  function renderBot(b, siteUrl) {
    $('#botPill').classList.toggle('is-on', b.running);
    $('#botPill span').textContent = b.running ? `@${b.username}` : 'Бот отключён';
    $('#botInfo').innerHTML = `
      <div class="bot-info__row"><span>Статус</span><b>${b.running ? '🟢 Работает' : '🔴 Не запущен'}</b></div>
      <div class="bot-info__row"><span>Бот</span>${b.username ? `<a href="https://t.me/${esc(b.username)}" target="_blank" rel="noopener">@${esc(b.username)}</a>` : '<b>—</b>'}</div>
      <div class="bot-info__row"><span>Адрес сайта</span><b>${esc(siteUrl)}</b></div>
      <div class="bot-info__row"><span>Mini App</span><b>${b.miniApp ? 'Включён' : 'Нужен https://'}</b></div>
      <div class="bot-info__row"><span>Чаты для уведомлений</span><b>${b.admins.length ? b.admins.map((a) => esc(a.name || a.chat_id)).join(', ') : 'нет — отправьте боту /admin'}</b></div>`;
  }
  async function loadSettings() {
    let r;
    try { r = await api('/api/admin/settings'); } catch (e) { return toast(e.message, true); }
    const s = r.settings;
    for (const [k, v] of Object.entries(s)) if (sf.elements[k]) sf.elements[k].value = v;
    $('#accentCode').textContent = s.accent;
    sf.dataset.logo = s.logo || '';
    renderBot(r.bot, r.siteUrl);
    applyBrand(s);
  }
  sf.elements.accent.addEventListener('input', (e) => {
    $('#accentCode').textContent = e.target.value;
    applyBrand({ accent: e.target.value, logo: sf.dataset.logo });
  });
  $('#logoInput').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      sf.dataset.logo = await uploadFile(f);
      $('#logoPreview').src = sf.dataset.logo;
      toast('Логотип загружен — нажмите «Сохранить»');
    } catch (er) { toast(er.message, true); }
  });
  $('#logoReset').addEventListener('click', () => { sf.dataset.logo = ''; $('#logoPreview').src = '/img/logo.svg'; });
  sf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(sf));
    data.logo = sf.dataset.logo || '';
    try {
      const r = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(data) });
      applyBrand(r.settings);
      toast('Настройки сохранены ✨');
    } catch (er) { toast(er.message, true); }
  });

  /* ---------------- start ---------------- */
  let poller;
  async function start() {
    $('#login').hidden = true;
    $('#app').hidden = false;
    const h = new Date().getHours();
    $('#hello').textContent = h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
    await loadSettings();
    go(view);
    clearInterval(poller);
    poller = setInterval(async () => {
      if (document.hidden || !token) return;
      try {
        const s = await api('/api/admin/stats');
        setNewBadge(s.totals.fresh);
        if (view === 'overview' && lastNew !== null) loadOverview();
        if (view === 'orders') loadOrders();
      } catch {}
    }, 20000);
  }

  if (token) start(); else showLogin();
})();
