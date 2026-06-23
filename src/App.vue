<template>
  <div class="top-bar">
    <div class="top-bar-content">
      <span>校園資訊服務</span>
      <span>|</span>
      <span>English</span>
    </div>
  </div>

  <header class="main-header">
    <h1>校園失物招領系統</h1>
    <p class="subtitle">Lost & Found Platform</p>
  </header>

  <div class="container">
    <main>
      <section class="form-section">
        <div class="section-header">
          <h2>發佈資訊</h2>
          <span class="line"></span>
        </div>
        
        <form @submit.prevent="submitItem" class="elegant-form">
          <div class="form-grid">
            <div class="form-group">
              <label>類型</label>
              <select v-model="formData.type" required>
                <option value="lost">我弄丟了東西 (Lost)</option>
                <option value="found">我撿到東西了 (Found)</option>
              </select>
            </div>
            <div class="form-group">
              <label>物品名稱</label>
              <input v-model="formData.title" type="text" placeholder="如：黑框眼鏡" required />
            </div>
            <div class="form-group">
              <label>發生地點</label>
              <input v-model="formData.location" type="text" placeholder="如：圖書館 3 樓" required />
            </div>
            <div class="form-group">
              <label>發生日期</label>
              <input v-model="formData.date" type="date" required />
            </div>
            <div class="form-group full-width">
              <label>聯絡方式</label>
              <input v-model="formData.contact" type="text" placeholder="Email 或 Line ID" required />
            </div>
            <div class="form-group full-width">
              <label>詳細特徵描述</label>
              <textarea v-model="formData.description" rows="3" placeholder="請描述物品的顏色、型號或特殊標記..."></textarea>
            </div>
            <div class="form-group full-width file-upload">
              <label for="imageUpload" class="file-label">
                <span class="upload-icon">📷</span> 上傳圖片 (選填)
              </label>
              <input type="file" id="imageUpload" @change="handleFileUpload" accept="image/*" />
            </div>
          </div>
          <button type="submit" class="submit-btn">送出資訊 Submit</button>
        </form>
      </section>

      <section class="list-section">
        <div class="section-header">
          <h2>最新動態</h2>
          <span class="line"></span>
        </div>

        <div class="grid-container">
          <div v-for="item in items" :key="item.id" class="card">
            <div class="card-image" v-if="item.image_url">
              <img :src="`http://localhost:3000${item.image_url}`" alt="物品照片" />
            </div>
            <div class="card-image placeholder" v-else>
              <span>No Image</span>
            </div>
            
            <div class="card-content">
              <div class="card-meta">
                <span class="badge" :class="item.type">{{ item.type === 'lost' ? '尋找中' : '待認領' }}</span>
                <span class="date">{{ item.date }}</span>
              </div>
              <h3>{{ item.title }}</h3>
              <ul class="details-list">
                <li><strong>地點：</strong>{{ item.location }}</li>
                <li><strong>聯絡：</strong>{{ item.contact }}</li>
              </ul>
              <p class="desc">{{ item.description }}</p>
              
              <div class="card-actions">
                <button @click="deleteItem(item.id)" class="delete-btn">
                  ✔ 標記為已結案 (撤下)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const items = ref([]);
const formData = ref({
  type: 'lost',
  title: '',
  description: '',
  location: '',
  date: '',
  contact: ''
});
const selectedFile = ref(null);

const fetchItems = async () => {
  try {
    const res = await axios.get('http://localhost:3000/api/items');
    items.value = res.data.data;
  } catch (error) {
    console.error('獲取資料失敗', error);
  }
};

const handleFileUpload = (event) => {
  selectedFile.value = event.target.files[0];
};

const submitItem = async () => {
  try {
    const submitData = new FormData();
    submitData.append('type', formData.value.type);
    submitData.append('title', formData.value.title);
    submitData.append('description', formData.value.description);
    submitData.append('location', formData.value.location);
    submitData.append('date', formData.value.date);
    submitData.append('contact', formData.value.contact);
    
    if (selectedFile.value) {
      submitData.append('image', selectedFile.value);
    }

    await axios.post('http://localhost:3000/api/items', submitData);

    alert('發佈成功！');
    formData.value = { type: 'lost', title: '', description: '', location: '', date: '', contact: '' };
    selectedFile.value = null;
    document.getElementById('imageUpload').value = ''; 
    fetchItems();
  } catch (error) {
    console.error('新增失敗', error);
    alert('發佈失敗，請檢查後端連線');
  }
};

// 新增：刪除項目的功能
const deleteItem = async (id) => {
  // 加入確認視窗，避免使用者誤觸
  if (!confirm('確定要將這則公告撤下嗎？這個動作無法復原。')) {
    return; 
  }
  
  try {
    await axios.delete(`http://localhost:3000/api/items/${id}`);
    alert('公告已成功撤下！');
    fetchItems(); // 撤下成功後，重新抓取最新的列表
  } catch (error) {
    console.error('撤下失敗', error);
    alert('撤下失敗，請確認後端連線。');
  }
};

onMounted(() => {
  fetchItems();
});
</script>

<style>
/* 引入 Google 字體 */
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500&family=Noto+Serif+TC:wght@500;700&display=swap');

:root {
  --fc-red: #8c1d2b;      /* 逢甲酒紅 */
  --fc-dark: #1a1a1a;     /* 深邃黑 */
  --bg-light: #fafafa;    /* 淺灰白背景 */
  --border-color: #e0e0e0;/* 分割線 */
  --text-main: #333333;   /* 內文深灰 */
  --text-light: #777777;  /* 輔助文字 */
}

body {
  margin: 0;
  background-color: var(--bg-light);
  font-family: 'Noto Sans TC', sans-serif;
  color: var(--text-main);
  -webkit-font-smoothing: antialiased;
}
</style>

<style scoped>
/* (前面的樣式保持不變) */
.top-bar { background-color: var(--fc-dark); color: #a0a0a0; font-size: 0.8em; padding: 8px 0; }
.top-bar-content { max-width: 1000px; margin: 0 auto; display: flex; justify-content: flex-end; gap: 15px; padding: 0 20px; }
.main-header { background-color: #ffffff; text-align: center; padding: 50px 20px 40px; border-bottom: 1px solid var(--border-color); box-shadow: 0 4px 20px rgba(0,0,0,0.02); }
.main-header h1 { font-family: 'Noto Serif TC', serif; color: var(--fc-red); font-size: 2.4em; margin: 0; letter-spacing: 3px; font-weight: 700; }
.subtitle { color: var(--text-light); font-size: 0.9em; letter-spacing: 2px; margin-top: 10px; text-transform: uppercase; }
.container { max-width: 1000px; margin: 0 auto; padding: 50px 20px; }
.section-header { display: flex; align-items: center; margin-bottom: 30px; }
.section-header h2 { font-family: 'Noto Serif TC', serif; font-size: 1.8em; color: var(--fc-dark); margin: 0; margin-right: 20px; letter-spacing: 1px; }
.section-header .line { flex-grow: 1; height: 1px; background-color: var(--border-color); }

.elegant-form { background: #ffffff; padding: 40px; border: 1px solid var(--border-color); border-top: 4px solid var(--fc-red); margin-bottom: 60px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 30px; }
.form-group { display: flex; flex-direction: column; }
.form-group.full-width { grid-column: span 2; }
.form-group label { font-size: 0.9em; color: var(--text-light); margin-bottom: 8px; font-weight: 500; }
input, select, textarea { padding: 12px 15px; border: 1px solid #cccccc; border-radius: 2px; font-family: 'Noto Sans TC', sans-serif; font-size: 1em; background-color: #fdfdfd; transition: border-color 0.3s; }
input:focus, select:focus, textarea:focus { outline: none; border-color: var(--fc-red); background-color: #ffffff; }
textarea { resize: vertical; }

.file-upload input[type="file"] { display: none; }
.file-label { display: inline-block; padding: 12px 15px; border: 1px dashed #b0b0b0; background-color: #f9f9f9; color: var(--text-main); text-align: center; cursor: pointer; border-radius: 2px; transition: all 0.3s; }
.file-label:hover { border-color: var(--fc-red); color: var(--fc-red); background-color: #fffafb; }

.submit-btn { margin-top: 30px; width: 100%; padding: 15px; background-color: var(--fc-red); color: white; border: none; border-radius: 2px; font-size: 1.1em; letter-spacing: 2px; cursor: pointer; transition: background-color 0.3s; font-family: 'Noto Serif TC', serif; }
.submit-btn:hover { background-color: #6a1420; }

.grid-container { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 30px; }
.card { background: #ffffff; border: 1px solid var(--border-color); transition: transform 0.3s, box-shadow 0.3s; display: flex; flex-direction: column; }
.card:hover { transform: translateY(-5px); box-shadow: 0 10px 25px rgba(0,0,0,0.06); }
.card-image { width: 100%; height: 200px; border-bottom: 1px solid var(--border-color); overflow: hidden; }
.card-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; }
.card:hover .card-image img { transform: scale(1.05); }
.card-image.placeholder { background-color: #f0f0f0; display: flex; align-items: center; justify-content: center; color: #aaaaaa; font-size: 0.9em; letter-spacing: 1px; }
.card-content { padding: 25px 20px; flex-grow: 1; display: flex; flex-direction: column; }
.card-meta { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.badge { font-size: 0.75em; padding: 4px 10px; border-radius: 20px; font-weight: 500; letter-spacing: 1px; }
.badge.lost { background-color: #fde8eb; color: var(--fc-red); border: 1px solid #fad1d7; }
.badge.found { background-color: #f0f4f8; color: #2c3e50; border: 1px solid #dce4ec; }
.date { font-size: 0.8em; color: var(--text-light); }
.card h3 { margin: 0 0 15px 0; font-size: 1.3em; color: var(--fc-dark); }
.details-list { list-style: none; padding: 0; margin: 0 0 15px 0; font-size: 0.9em; color: #555; line-height: 1.6; }
.details-list strong { color: var(--text-main); font-weight: 500; }
.desc { font-size: 0.9em; color: var(--text-light); line-height: 1.6; margin: 0; }

/* 新增的撤下按鈕樣式 */
.card-actions {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid var(--border-color);
  text-align: right;
  margin-top: auto; /* 將按鈕區塊推到底部 */
}
.delete-btn {
  background-color: transparent;
  color: var(--text-light);
  border: 1px solid var(--border-color);
  padding: 6px 12px;
  border-radius: 2px;
  cursor: pointer;
  font-size: 0.85em;
  transition: all 0.3s;
  font-family: 'Noto Sans TC', sans-serif;
}
.delete-btn:hover {
  background-color: #f9f9f9;
  color: var(--fc-red);
  border-color: var(--fc-red);
}

@media (max-width: 600px) {
  .form-grid { grid-template-columns: 1fr; }
  .form-group.full-width { grid-column: span 1; }
  .elegant-form { padding: 25px; }
}
</style>