import "server-only";
import mysql, { type Pool, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";
import { EXTRAS, MENU, SAUCES } from "@/data/menu";
import { DEFAULT_SETTINGS } from "./settings";

declare global {
  // Re-used across hot reloads in dev and across invocations of a warm serverless function.
  var __zofoodPool: Pool | undefined;
  var __zofoodSchema: Promise<void> | undefined;
}

function createPool() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const u = new URL(url);
  // Hosted MySQL (TiDB Cloud, Aiven…) needs TLS: add ?ssl=true to the URL.
  const ssl = u.searchParams.get("ssl") === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined;
  return mysql.createPool({
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.replace(/^\//, ""),
    ssl,
    connectionLimit: 4,
    charset: "utf8mb4",
    timezone: "Z",
    dateStrings: false,
  });
}

export function pool() {
  globalThis.__zofoodPool ??= createPool();
  return globalThis.__zofoodPool;
}

export async function q<T extends RowDataPacket[]>(sql: string, params: unknown[] = []) {
  await ensureSchema();
  const [rows] = await pool().query<T>(sql, params);
  return rows;
}

export async function exec(sql: string, params: unknown[] = []) {
  await ensureSchema();
  const [res] = await pool().execute<ResultSetHeader>(sql, params as never[]);
  return res;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(32) PRIMARY KEY,
    sort INT NOT NULL DEFAULT 0,
    name JSON NOT NULL,
    tagline JSON NOT NULL,
    note JSON NULL,
    sauces TINYINT(1) NOT NULL DEFAULT 0,
    sized TINYINT(1) NOT NULL DEFAULT 0,
    extras JSON NULL,
    active TINYINT(1) NOT NULL DEFAULT 1
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id VARCHAR(32) NOT NULL,
    slug VARCHAR(64) NOT NULL,
    sort INT NOT NULL DEFAULT 0,
    name JSON NOT NULL,
    price INT NOT NULL,
    price_l INT NULL,
    price_xl INT NULL,
    photo VARCHAR(64) NULL,
    color VARCHAR(16) NULL,
    badge VARCHAR(8) NULL,
    available TINYINT(1) NOT NULL DEFAULT 1,
    active TINYINT(1) NOT NULL DEFAULT 1,
    UNIQUE KEY uq_cat_slug (category_id, slug)
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS extras (
    id VARCHAR(32) PRIMARY KEY,
    name JSON NOT NULL,
    price INT NOT NULL,
    photo VARCHAR(64) NOT NULL,
    available TINYINT(1) NOT NULL DEFAULT 1
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS sauces (
    id VARCHAR(32) PRIMARY KEY,
    name JSON NOT NULL,
    color VARCHAR(16) NOT NULL,
    available TINYINT(1) NOT NULL DEFAULT 1
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS settings (
    k VARCHAR(32) PRIMARY KEY,
    v JSON NOT NULL
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS promo_codes (
    code VARCHAR(32) PRIMARY KEY,
    kind VARCHAR(8) NOT NULL,
    value INT NOT NULL,
    min_total INT NOT NULL DEFAULT 0,
    max_uses INT NULL,
    used INT NOT NULL DEFAULT 0,
    ends_at DATETIME NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    customer_name VARCHAR(80) NOT NULL,
    phone VARCHAR(32) NULL,
    mode VARCHAR(12) NOT NULL,
    address VARCHAR(255) NULL,
    deliver_at VARCHAR(8) NULL,
    subtotal INT NOT NULL,
    discount INT NOT NULL DEFAULT 0,
    total INT NOT NULL,
    promo_code VARCHAR(32) NULL,
    status VARCHAR(12) NOT NULL DEFAULT 'new',
    lang VARCHAR(4) NULL,
    KEY idx_created (created_at)
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    category_id VARCHAR(32) NOT NULL,
    product_slug VARCHAR(64) NOT NULL,
    label VARCHAR(120) NOT NULL,
    size VARCHAR(2) NULL,
    extras JSON NULL,
    sauces JSON NULL,
    note VARCHAR(160) NULL,
    qty INT NOT NULL,
    unit_price INT NOT NULL,
    KEY idx_order (order_id),
    KEY idx_product (category_id, product_slug)
  ) DEFAULT CHARSET=utf8mb4`,
];

async function migrate() {
  const db = pool();
  for (const sql of SCHEMA) await db.query(sql);

  // First run: copy the menu that ships with the app into the database.
  const [[{ n }]] = await db.query<RowDataPacket[]>("SELECT COUNT(*) AS n FROM categories");
  if (Number(n) === 0) {
    for (const [ci, c] of MENU.entries()) {
      await db.execute(
        "INSERT INTO categories (id, sort, name, tagline, note, sauces, sized, extras, active) VALUES (?,?,?,?,?,?,?,?,1)",
        [c.id, ci, JSON.stringify(c.name), JSON.stringify(c.tagline), c.note ? JSON.stringify(c.note) : null, c.sauces ? 1 : 0, c.sized ? 1 : 0, c.extras ? JSON.stringify(c.extras) : null]
      );
      for (const [vi, v] of c.variants.entries()) {
        await db.execute(
          "INSERT INTO products (category_id, slug, sort, name, price, price_l, price_xl, photo, color, badge) VALUES (?,?,?,?,?,?,?,?,?,?)",
          [c.id, v.id, vi, JSON.stringify(v.name), v.price, v.sizes?.L ?? null, v.sizes?.XL ?? null, v.photo ?? null, v.color ?? null, v.badge ?? null]
        );
      }
    }
    for (const x of EXTRAS) await db.execute("INSERT INTO extras (id, name, price, photo) VALUES (?,?,?,?)", [x.id, JSON.stringify(x.name), x.price, x.photo]);
    for (const s of SAUCES) await db.execute("INSERT INTO sauces (id, name, color) VALUES (?,?,?)", [s.id, JSON.stringify(s.name), s.color]);
  }
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    await db.execute("INSERT IGNORE INTO settings (k, v) VALUES (?, ?)", [k, JSON.stringify(v)]);
  }
}

export function ensureSchema() {
  globalThis.__zofoodSchema ??= migrate().catch((e) => {
    globalThis.__zofoodSchema = undefined; // retry on next request
    throw e;
  });
  return globalThis.__zofoodSchema;
}
