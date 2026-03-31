require("dotenv").config();
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const dataDir = process.env.DATA_DIR
  ? path.resolve(process.cwd(), process.env.DATA_DIR)
  : path.join(__dirname, "data");

const dbDir = path.join(dataDir, "database");
fs.mkdirSync(dbDir, { recursive: true });

const dbPath = path.join(dbDir, "app.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("SQLite bağlantı hatası:", err.message);
  } else {
    console.log("SQLite veritabanına bağlanıldı.");
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      filename TEXT NOT NULL,
      filepath TEXT NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.all(`PRAGMA table_info(videos)`, [], (err, columns) => {
    if (err) {
      console.error("Tablo bilgisi okunamadı:", err.message);
      return;
    }

    const hasUserId = columns.some((col) => col.name === "user_id");
    const hasThumbnailPath = columns.some((col) => col.name === "thumbnail_path");

    if (!hasUserId) {
      db.run(`ALTER TABLE videos ADD COLUMN user_id INTEGER`, (alterErr) => {
        if (alterErr) {
          console.error("videos tablosuna user_id eklenemedi:", alterErr.message);
        } else {
          console.log("videos tablosuna user_id kolonu eklendi.");
        }
      });
    }

    if (!hasThumbnailPath) {
      db.run(`ALTER TABLE videos ADD COLUMN thumbnail_path TEXT`, (alterErr) => {
        if (alterErr) {
          console.error("videos tablosuna thumbnail_path eklenemedi:", alterErr.message);
        } else {
          console.log("videos tablosuna thumbnail_path kolonu eklendi.");
        }
      });
    }
  });
});

module.exports = db;