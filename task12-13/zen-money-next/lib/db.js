import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

function createDb() {
  let file = path.join(process.cwd(), "data", "zen-money.db");

  if (process.env.VERCEL) {
    const tmp = "/tmp/zen-money.db";
    if (!fs.existsSync(tmp) && fs.existsSync(file)) fs.copyFileSync(file, tmp);
    file = tmp;
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }

  const db = new Database(file);

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      type TEXT NOT NULL,
      category_id INTEGER REFERENCES categories(id),
      description TEXT,
      date TEXT NOT NULL
    );
  `);

  if (db.prepare("SELECT COUNT(*) AS c FROM categories").get().c === 0) {
    const ins = db.prepare("INSERT INTO categories (name) VALUES (?)");
    ["Еда", "Транспорт", "Зарплата"].forEach((n) => ins.run(n));
  }

  return db;
}

// кэш на globalThis: hot reload в dev не открывает базу заново
const db = globalThis.__zenDb ?? (globalThis.__zenDb = createDb());
export default db;