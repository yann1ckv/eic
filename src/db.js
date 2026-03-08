const path = require("path");
const fs = require("fs");
const bcrypt = require("bcrypt");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const { modules: seedModules } = require("./seeds");

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), "data.sqlite");
const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL || "admin@eic.local";
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || "Admin123!";
const DEFAULT_ADMIN_NAME = process.env.DEFAULT_ADMIN_NAME || "EIC Admin";

async function initDb() {
  if (!fs.existsSync(path.dirname(DB_PATH))) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  }

  const db = await open({
    filename: DB_PATH,
    driver: sqlite3.Database,
  });

  await db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'student')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT,
      description TEXT,
      order_index INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT,
      goal TEXT,
      content TEXT,
      exercise TEXT,
      order_index INTEGER NOT NULL DEFAULT 1,
      asset_path TEXT,
      asset_name TEXT,
      asset_mime TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
    );
  `);

  await seedDefaultUsers(db);
  await syncSeedModules(db);

  return db;
}

async function seedDefaultUsers(db) {
  const admin = await db.get("SELECT id FROM users WHERE email = ?", DEFAULT_ADMIN_EMAIL.toLowerCase());
  if (!admin) {
    const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 12);
    await db.run(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
      DEFAULT_ADMIN_NAME,
      DEFAULT_ADMIN_EMAIL.toLowerCase(),
      passwordHash
    );
  }
}

async function syncSeedModules(db) {
  for (const module of seedModules) {
    const existingModule = await db.get("SELECT id FROM modules WHERE order_index = ?", module.order);
    let moduleId;

    if (existingModule) {
      moduleId = existingModule.id;
      await db.run(
        `UPDATE modules
         SET title = ?, subtitle = ?, description = ?, is_active = 1
         WHERE id = ?`,
        module.title,
        module.subtitle || null,
        module.description || null,
        moduleId
      );
    } else {
      const result = await db.run(
        "INSERT INTO modules (title, subtitle, description, order_index, is_active) VALUES (?, ?, ?, ?, 1)",
        module.title,
        module.subtitle || null,
        module.description || null,
        module.order
      );
      moduleId = result.lastID;
    }

    if (module.lesson) {
      const existingLesson = await db.get(
        "SELECT id FROM lessons WHERE module_id = ? ORDER BY order_index ASC, id ASC LIMIT 1",
        moduleId
      );

      if (existingLesson) {
        await db.run(
          `UPDATE lessons
           SET title = ?, summary = ?, goal = ?, content = ?, exercise = ?, order_index = 1
           WHERE id = ?`,
          module.lesson.title,
          module.lesson.summary,
          module.lesson.goal,
          module.lesson.content,
          module.lesson.exercise,
          existingLesson.id
        );

        await db.run("DELETE FROM lessons WHERE module_id = ? AND id <> ?", moduleId, existingLesson.id);
      } else {
        await db.run(
          `INSERT INTO lessons
           (module_id, title, summary, goal, content, exercise, order_index)
           VALUES (?, ?, ?, ?, ?, ?, 1)`,
          moduleId,
          module.lesson.title,
          module.lesson.summary,
          module.lesson.goal,
          module.lesson.content,
          module.lesson.exercise
        );
      }
    }
  }

  await db.run(
    `UPDATE modules
     SET is_active = 0
     WHERE order_index NOT IN (${seedModules.map(() => "?").join(",")})`,
    ...seedModules.map((module) => module.order)
  );
}

module.exports = {
  initDb,
};
