const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs'); 
const db = require('./database');

const app = express();
const PORT = 3000;

// --- 自動檢查並建立 uploads 資料夾 ---
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
    console.log('已自動建立 uploads 資料夾');
}
// ----------------------------------

app.use(cors());
app.use(express.json());

// 1. 讓前端可以透過 /uploads 路徑讀取到 server/uploads 資料夾內的圖片
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 2. 讓 Express 提供打包後的前端靜態檔案 (讀取上一層的 dist 資料夾)
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// 設定 Multer 儲存引擎
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir); 
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// ==========================================
// API 路由區塊
// ==========================================

// 取得所有物品清單 API
app.get('/api/items', (req, res) => {
    const sql = `SELECT * FROM items ORDER BY created_at DESC`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// 撤下/刪除紀錄 API
app.delete('/api/items/:id', (req, res) => {
    const id = req.params.id;

    // 先查詢該物品，看是否有圖片需要一併刪除
    db.get(`SELECT image_url FROM items WHERE id = ?`, [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        // 刪除資料庫紀錄
        db.run(`DELETE FROM items WHERE id = ?`, id, function(err) {
            if (err) return res.status(500).json({ error: err.message });

            // 如果該紀錄有圖片，且檔案存在，則刪除實體圖片檔案
            if (row && row.image_url) {
                const fileName = row.image_url.split('/').pop();
                const filePath = path.join(uploadDir, fileName);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }

            console.log(`✅ 成功撤下公告，ID: ${id}`);
            res.json({ message: '公告已撤下' });
        });
    });
});

// 新增失物/拾獲紀錄 API (包含圖片上傳)
app.post('/api/items', upload.single('image'), (req, res) => {
    const { type, title, description, location, date, contact } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const sql = `INSERT INTO items (type, title, description, location, date, contact, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [type, title, description, location, date, contact, imageUrl], function(err) {
        if (err) {
            console.error('❌ 資料庫寫入錯誤:', err.message);
            return res.status(500).json({ error: err.message });
        }
        console.log('✅ 成功寫入資料庫，新增 ID:', this.lastID);
        res.json({ message: '新增成功', id: this.lastID });
    });
});

// ==========================================
// 前端畫面路由區塊 (這段一定要放在所有 API 的最下方)
// ==========================================

// 捕捉所有未匹配到 API 的請求，統一交給 Vue 的 index.html 處理 (支援 Express 5)
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
});

// 啟動伺服器
app.listen(PORT, () => {
    console.log(`後端伺服器運行於 http://localhost:${PORT}`);
});