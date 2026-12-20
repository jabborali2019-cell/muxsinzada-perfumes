import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';

const root = path.join(import.meta.dirname, '..');
if (fs.existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const { db, getSettings, saveSettings, rowToOrder, STATUSES } = await import('./db.js');
const { createBot, verifyInitData } = await import('./telegram.js');

const PORT = Number(process.env.PORT) || 3000;
const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

if (!ADMIN_PASSWORD) console.warn('⚠️  ADMIN_PASSWORD не задан — вход в панель управления невозможен.');

const bot = createBot({ token: TOKEN, siteUrl: SITE_URL, adminPassword: ADMIN_PASSWORD });

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

/* ---------------- helpers ---------------- */

const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const int = (v, def = 0) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : def);

function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip;
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) return res.status(429).json({ error: 'Слишком много запросов, попробуйте позже' });
    list.push(now);
    hits.set(key, list);
    next();
  };
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verify(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const data = JSON.parse(Buffer.from(body, 'base64url').toString());
  return data.exp > Date.now() ? data : null;
}

function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!verify(token)) return res.status(401).json({ error: 'Требуется вход' });
  next();
}

function publicProduct(p) {
  return {
    id: p.id, name: p.name, brand: p.brand, category: p.category, description: p.description,
    notes: p.notes, volume: p.volume, price: p.price, old_price: p.old_price, image: p.image,
    color: p.color, stock: p.stock, featured: Boolean(p.featured),
  };
}

function setOrderStatus(id, status) {
  if (!STATUSES.includes(status)) return null;
  const res = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  if (!res.changes) return null;
  const order = rowToOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(id));
  bot.onStatusChanged(order);
  return order;
}

/* ---------------- uploads ---------------- */

const uploadDir = path.join(root, 'public', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const IMAGE_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${IMAGE_EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, Boolean(IMAGE_EXT[file.mimetype])),
});

/* ---------------- public API ---------------- */

app.get('/api/settings', (req, res) => {
  const s = getSettings();
  res.json({ ...s, telegram_bot: bot.info().username });
});

app.get('/api/products', (req, res) => {
  const rows = db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY featured DESC, id DESC').all();
  res.json(rows.map(publicProduct));
});

app.post('/api/orders', rateLimit({ windowMs: 10 * 60_000, max: 8 }), (req, res) => {
  const b = req.body || {};
  const name = str(b.name, 80);
  const phone = str(b.phone, 30);
  const address = str(b.address, 300);
  const comment = str(b.comment, 500);
  if (name.length < 2) return res.status(400).json({ error: 'Укажите имя' });
  if (phone.replace(/\D/g, '').length < 7) return res.status(400).json({ error: 'Укажите корректный телефон' });
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) {
    return res.status(400).json({ error: 'Корзина пуста' });
  }

  const getProduct = db.prepare('SELECT * FROM products WHERE id = ? AND active = 1');
  const items = [];
  for (const raw of b.items) {
    const qty = Math.min(int(raw?.qty, 1), 20);
    const p = getProduct.get(int(raw?.id));
    if (!p || qty < 1) continue;
    if (p.stock < qty) return res.status(400).json({ error: `«${p.name}»: недостаточно на складе (${p.stock})` });
    items.push({ id: p.id, name: p.name, brand: p.brand, volume: p.volume, price: p.price, qty });
  }
  if (!items.length) return res.status(400).json({ error: 'Товары не найдены' });

  const delivery = int(getSettings().delivery_price);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0) + delivery;
  const tgUser = verifyInitData(b.tgInitData, TOKEN);

  let order;
  db.exec('BEGIN');
  try {
    const r = db
      .prepare('INSERT INTO orders (name, phone, address, comment, items, total, tg_user_id) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(name, phone, address, comment, JSON.stringify(items), total, tgUser?.id ?? null);
    const dec = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
    for (const i of items) dec.run(i.qty, i.id);
    db.exec('COMMIT');
    order = rowToOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(r.lastInsertRowid));
  } catch (e) {
    db.exec('ROLLBACK');
    console.error(e);
    return res.status(500).json({ error: 'Не удалось сохранить заказ' });
  }

  bot.notifyNewOrder(order);
  res.status(201).json({ ok: true, code: order.code, total: order.total });
});

app.post('/api/contact', rateLimit({ windowMs: 10 * 60_000, max: 5 }), (req, res) => {
  const msg = { name: str(req.body?.name, 80), phone: str(req.body?.phone, 30), message: str(req.body?.message, 1000) };
  if (msg.name.length < 2 || msg.message.length < 2) return res.status(400).json({ error: 'Заполните имя и сообщение' });
  db.prepare('INSERT INTO messages (name, phone, message) VALUES (?, ?, ?)').run(msg.name, msg.phone, msg.message);
  bot.notifyMessage(msg);
  res.json({ ok: true });
});

/* ---------------- admin API ---------------- */

app.post('/api/admin/login', rateLimit({ windowMs: 15 * 60_000, max: 10 }), (req, res) => {
  const given = Buffer.from(String(req.body?.password || ''));
  const real = Buffer.from(ADMIN_PASSWORD);
  const ok = real.length > 0 && given.length === real.length && crypto.timingSafeEqual(given, real);
  if (!ok) return res.status(401).json({ error: 'Неверный пароль' });
  res.json({ token: sign({ role: 'admin', exp: Date.now() + 7 * 24 * 3600_000 }) });
});

const admin = express.Router();
admin.use(requireAdmin);

admin.get('/stats', (req, res) => {
  const totals = db
    .prepare(
      `SELECT COUNT(*) AS orders,
        COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total END), 0) AS revenue,
        COALESCE(SUM(status = 'new'), 0) AS fresh,
        COALESCE(SUM(date(created_at) = date('now')), 0) AS today,
        COALESCE(AVG(CASE WHEN status != 'cancelled' THEN total END), 0) AS avg_check
       FROM orders`
    )
    .get();
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const r of db.prepare('SELECT status, COUNT(*) AS n FROM orders GROUP BY status').all()) byStatus[r.status] = r.n;

  const daily = db
    .prepare(
      `SELECT date(created_at) AS day, COUNT(*) AS orders,
        COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total END), 0) AS revenue
       FROM orders WHERE created_at >= date('now', '-13 days') GROUP BY day`
    )
    .all();
  const map = new Map(daily.map((d) => [d.day, d]));
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
    days.push(map.get(d) || { day: d, orders: 0, revenue: 0 });
  }

  const top = new Map();
  for (const o of db.prepare("SELECT items FROM orders WHERE status != 'cancelled'").all()) {
    for (const i of JSON.parse(o.items)) {
      const t = top.get(i.id) || { id: i.id, name: i.name, brand: i.brand, qty: 0, revenue: 0 };
      t.qty += i.qty;
      t.revenue += i.qty * i.price;
      top.set(i.id, t);
    }
  }

  const products = db
    .prepare('SELECT COUNT(*) AS total, COALESCE(SUM(stock <= 2), 0) AS low FROM products WHERE active = 1')
    .get();
  const recent = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 6').all().map(rowToOrder);

  res.json({
    totals: { ...totals, avg_check: Math.round(totals.avg_check) },
    byStatus,
    days,
    top: [...top.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
    products,
    recent,
    messages: db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 5').all(),
  });
});

admin.get('/orders', (req, res) => {
  const status = STATUSES.includes(req.query.status) ? req.query.status : null;
  const q = str(req.query.q, 60);
  let sql = 'SELECT * FROM orders WHERE 1=1';
  const args = [];
  if (status) { sql += ' AND status = ?'; args.push(status); }
  if (q) { sql += ' AND (name LIKE ? OR phone LIKE ? OR id = ?)'; args.push(`%${q}%`, `%${q}%`, int(q.replace(/\D/g, '')) - 1000); }
  sql += ' ORDER BY id DESC LIMIT 300';
  res.json(db.prepare(sql).all(...args).map(rowToOrder));
});

admin.patch('/orders/:id', (req, res) => {
  const order = setOrderStatus(int(req.params.id), str(req.body?.status, 20));
  if (!order) return res.status(400).json({ error: 'Неверный заказ или статус' });
  res.json(order);
});

admin.delete('/orders/:id', (req, res) => {
  db.prepare('DELETE FROM orders WHERE id = ?').run(int(req.params.id));
  res.json({ ok: true });
});

function productFields(b) {
  return {
    name: str(b.name, 120),
    brand: str(b.brand, 120),
    category: ['women', 'men', 'unisex'].includes(b.category) ? b.category : 'unisex',
    description: str(b.description, 1500),
    notes: str(b.notes, 300),
    volume: str(b.volume, 30) || '100 ml',
    price: int(b.price),
    old_price: int(b.old_price),
    image: /^\/(uploads|img\/products)\/[\w.-]+$/.test(b.image || '') || /^https:\/\//.test(b.image || '') ? str(b.image, 500) : '',
    color: /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : '#c9a35a',
    stock: int(b.stock, 0),
    featured: b.featured ? 1 : 0,
    active: b.active === false || b.active === 0 ? 0 : 1,
  };
}

admin.get('/products', (req, res) => {
  res.json(db.prepare('SELECT * FROM products ORDER BY id DESC').all());
});

admin.post('/products', (req, res) => {
  const f = productFields(req.body || {});
  if (!f.name) return res.status(400).json({ error: 'Укажите название' });
  const keys = Object.keys(f);
  const r = db
    .prepare(`INSERT INTO products (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`)
    .run(...Object.values(f));
  res.status(201).json(db.prepare('SELECT * FROM products WHERE id = ?').get(r.lastInsertRowid));
});

admin.put('/products/:id', (req, res) => {
  const f = productFields(req.body || {});
  if (!f.name) return res.status(400).json({ error: 'Укажите название' });
  const id = int(req.params.id);
  db.prepare(`UPDATE products SET ${Object.keys(f).map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...Object.values(f), id);
  res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(id));
});

admin.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(int(req.params.id));
  res.json({ ok: true });
});

admin.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Нужен файл JPG, PNG, WEBP или GIF до 6 МБ' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

admin.get('/settings', (req, res) => res.json({ settings: getSettings(), bot: bot.info(), siteUrl: SITE_URL }));

admin.put('/settings', (req, res) => {
  const b = { ...(req.body || {}) };
  if (b.accent !== undefined && !/^#[0-9a-f]{6}$/i.test(b.accent)) delete b.accent;
  if (b.logo !== undefined && b.logo !== '' && !/^\/uploads\/[\w.-]+$/.test(b.logo)) delete b.logo;
  res.json({ settings: saveSettings(b), bot: bot.info(), siteUrl: SITE_URL });
});

admin.delete('/messages/:id', (req, res) => {
  db.prepare('DELETE FROM messages WHERE id = ?').run(int(req.params.id));
  res.json({ ok: true });
});

app.use('/api/admin', admin);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

/* ---------------- static ---------------- */

app.use(express.static(path.join(root, 'public'), {
  extensions: ['html'],
  maxAge: '1h',
  // HTML всегда проверяется заново, чтобы после обновлений клиенты сразу видели новую версию
  setHeaders: (res, file) => { if (file.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); },
}));
app.get('/admin', (req, res) => res.set('Cache-Control', 'no-cache').sendFile(path.join(root, 'public', 'admin', 'index.html')));
app.use((req, res) => res.status(404).sendFile(path.join(root, 'public', 'index.html')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Файл слишком большой' : 'Ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`✨ Muxsinzada Perfumes: http://localhost:${PORT}`);
  console.log(`👑 Панель управления: http://localhost:${PORT}/admin`);
  bot.start(setOrderStatus);
});
