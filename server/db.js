import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.join(import.meta.dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, 'store.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS products (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    brand        TEXT NOT NULL DEFAULT '',
    category     TEXT NOT NULL DEFAULT 'unisex',
    description  TEXT NOT NULL DEFAULT '',
    notes        TEXT NOT NULL DEFAULT '',
    volume       TEXT NOT NULL DEFAULT '100 ml',
    price        INTEGER NOT NULL DEFAULT 0,
    old_price    INTEGER NOT NULL DEFAULT 0,
    image        TEXT NOT NULL DEFAULT '',
    color        TEXT NOT NULL DEFAULT '#c9a35a',
    stock        INTEGER NOT NULL DEFAULT 10,
    featured     INTEGER NOT NULL DEFAULT 0,
    active       INTEGER NOT NULL DEFAULT 1,
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    phone        TEXT NOT NULL,
    address      TEXT NOT NULL DEFAULT '',
    comment      TEXT NOT NULL DEFAULT '',
    items        TEXT NOT NULL,
    total        INTEGER NOT NULL,
    status       TEXT NOT NULL DEFAULT 'new',
    tg_user_id   INTEGER,
    tg_refs      TEXT NOT NULL DEFAULT '[]',
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admins (
    chat_id      INTEGER PRIMARY KEY,
    name         TEXT NOT NULL DEFAULT '',
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    phone        TEXT NOT NULL,
    message      TEXT NOT NULL,
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export const STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const DEFAULT_SETTINGS = {
  store_name: 'Muxsinzada Perfumes',
  phone: '+998 90 000 00 00',
  instagram: 'muxsinzada_perfumes',
  telegram: '',
  address: 'Toshkent, O‘zbekiston',
  work_hours: '10:00 – 22:00',
  delivery_price: '0',
  accent: '#e6e4de',
  logo: '',
  hero_title: 'Muxsinzada',
  hero_subtitle: 'Perfumes',
};

{
  const insert = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) insert.run(k, v);
  // Переход на монохромный стиль логотипа: старый золотой цвет по умолчанию заменяется
  db.prepare("UPDATE settings SET value = '#e6e4de' WHERE key = 'accent' AND value = '#c9a35a'").run();
}

export function getSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export function saveSettings(patch) {
  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (patch[key] !== undefined) upsert.run(key, String(patch[key]).slice(0, 500));
  }
  return getSettings();
}

// Демо-товары: заполняются один раз, когда каталог пуст. Редактируются в панели управления.
const count = db.prepare('SELECT COUNT(*) AS n FROM products').get().n;
if (count === 0) {
  const seed = [
    ['Sauvage Elixir', 'Dior', 'men', 'Пряный, древесный и насыщенный аромат с характером.', 'Грейпфрут, корица · Лаванда · Сандал, амбра', '100 ml', 1650000, 1850000, '#2b4a6f', 1],
    ['Baccarat Rouge 540', 'Maison Francis Kurkdjian', 'unisex', 'Сияющий амброво-цветочный аромат, ставший легендой.', 'Шафран, жасмин · Амбра · Кедр, смола', '70 ml', 3900000, 0, '#b4413c', 1],
    ['Black Opium', 'YSL', 'women', 'Кофе, ваниль и белые цветы — магнетизм вечера.', 'Груша, розовый перец · Кофе, жасмин · Ваниль, пачули', '90 ml', 1450000, 1600000, '#3a2340', 1],
    ['Oud Wood', 'Tom Ford', 'unisex', 'Редкий уд, сандал и тонкие специи востока.', 'Уд, розовое дерево · Кардамон · Сандал, ветивер', '50 ml', 2700000, 0, '#5b3a22', 0],
    ['Libre Intense', 'YSL', 'women', 'Свобода в лаванде и цветке апельсина.', 'Мандарин · Лаванда, флёрдоранж · Ваниль, амбра', '90 ml', 1550000, 0, '#c9a35a', 0],
    ['Aventus', 'Creed', 'men', 'Фруктово-шипровый аромат победителя.', 'Ананас, бергамот · Берёза, пачули · Мускус, дубовый мох', '100 ml', 4200000, 4500000, '#1f3b2d', 1],
    ['Good Girl', 'Carolina Herrera', 'women', 'Дерзкий контраст тубероз и какао.', 'Миндаль, кофе · Тубероза, жасмин · Какао, тонка', '80 ml', 1350000, 0, '#1b1f3b', 0],
    ['Lost Cherry', 'Tom Ford', 'unisex', 'Сочная вишня, горький миндаль и ликёр.', 'Вишня, миндаль · Роза, жасмин · Перуанский бальзам', '50 ml', 3300000, 0, '#7a1424', 0],
  ];
  const ins = db.prepare(`INSERT INTO products
    (name, brand, category, description, notes, volume, price, old_price, color, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const p of seed) ins.run(...p);
}

export function orderCode(id) {
  return `MZ-${String(1000 + Number(id))}`;
}

export function rowToOrder(row) {
  if (!row) return null;
  return {
    ...row,
    code: orderCode(row.id),
    items: JSON.parse(row.items),
    tg_refs: JSON.parse(row.tg_refs || '[]'),
  };
}
