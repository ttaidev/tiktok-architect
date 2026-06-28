# 🎯 TikTok Live Architect

> Công cụ quản lý thu nhập livestream TikTok — theo dõi chat, quà tặng, follow theo thời gian thực với dashboard web đẹp mắt.

---

## ✨ Tính năng

- 💬 Hiển thị chat live theo thời gian thực
- 🎁 Theo dõi quà tặng & số Xu nhận được
- 👥 Thông báo follow mới
- 👁️ Đếm số người đang xem
- 💰 Ước tính thu nhập quy đổi VNĐ
- 📦 Thống kê kê khai quà tặng
- 📊 Ghi dữ liệu lên Google Sheets *(tùy chọn)*
- 🔊 Âm thanh thông báo quà & follow

---

## 🚀 Cài đặt & Chạy

### Yêu cầu
- [Node.js](https://nodejs.org/) v18 trở lên

### Bước 1: Clone & cài dependencies

```bash
git clone https://github.com/your-username/livetiktokarchitect.git
cd livetiktokarchitect
npm install
```

### Bước 2: Chạy ứng dụng

```bash
node tiktoklive.js
```

Nhập TikTok username khi được hỏi (ví dụ: `@taphoadev`).

### Bước 3: Mở dashboard

Truy cập [http://localhost:3000](http://localhost:3000) trên trình duyệt.

---

## 📊 Tích hợp Google Sheets *(tùy chọn)*

Nếu muốn ghi dữ liệu live vào Google Sheets:

1. Tạo **Service Account** trên [Google Cloud Console](https://console.cloud.google.com/)
2. Bật **Google Sheets API**
3. Tải file JSON credentials về, đổi tên thành `credentials.json`, đặt vào thư mục gốc
4. Chia sẻ Google Sheet với email Service Account (quyền Editor)
5. Khi chạy tool, nhập Google Sheet ID vào ô được hỏi

> ⚠️ **Lưu ý:** File `credentials.json` đã được thêm vào `.gitignore` — **không commit file này lên GitHub**.

---

## 📁 Cấu trúc project

```
livetiktokarchitect/
├── tiktoklive.js       # File chính
├── package.json        # Dependencies
├── credentials.json    # Google credentials (KHÔNG commit - xem .gitignore)
└── README.md
```

---

## 🔧 Cấu hình

Có thể chỉnh các thông số trong `tiktoklive.js`:

| Biến | Mặc định | Mô tả |
|------|----------|-------|
| `PORT` | `3000` | Port server web |
| `EXCHANGE_RATE` | `400` | Tỉ lệ quy đổi: 1 Xu = N VNĐ |

---

## 📞 Hỗ trợ

- Zalo: [0345752055](https://zalo.me/0345752055)
- Web: [ttai207.io.vn](https://ttai207.io.vn)

---

## ⚠️ Lưu ý

Tool này sử dụng thư viện `tiktok-live-connector` để kết nối WebSocket với TikTok Live. Hãy đảm bảo tài khoản đang phát live khi sử dụng.
