const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'lost_found.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('資料庫連接失敗:', err.message);
    else console.log('成功連接到 SQLite 資料庫');
});

db.serialize(() => {
    // 新增了 image_url 欄位
    db.run(`CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        location TEXT,
        date TEXT NOT NULL,
        contact TEXT NOT NULL,
        image_url TEXT, 
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

module.exports = db;