# 🎯 TikTok Live Architect

<img width="1892" height="1027" alt="image" src="https://github.com/user-attachments/assets/b8305e6e-27d8-41cd-87ac-d4c2b4d8d370" />

> A TikTok livestream income management tool — track live chat, gifts, followers, and viewer statistics in real time through a modern web dashboard.

---

## ✨ Features

* 💬 Real-time live chat display
* 🎁 Track gifts and received Coins
* 👥 New follower notifications
* 👁️ Live viewer count monitoring
* 💰 Estimated earnings conversion
* 📦 Gift statistics and reports
* 📊 Export live data to Google Sheets *(optional)*
* 🔊 Sound notifications for gifts and follows

---

## 🚀 Installation & Usage

### Requirements

* Node.js v18 or later

### Step 1: Clone the repository & install dependencies

```bash
git clone https://github.com/your-username/livetiktokarchitect.git
cd livetiktokarchitect
npm install
```

### Step 2: Run the application

```bash
node tiktoklive.js
```

Enter the TikTok username when prompted (e.g. `@taphoadev`).

### Step 3: Open the dashboard

Visit:

```
http://localhost:3000
```

in your web browser.

---

## 📊 Google Sheets Integration *(Optional)*

To save livestream data directly to Google Sheets:

1. Create a **Service Account** in Google Cloud Console
2. Enable the **Google Sheets API**
3. Download the JSON credentials file, rename it to `credentials.json`, and place it in the project root directory
4. Share your Google Sheet with the Service Account email and grant **Editor** permission
5. When launching the tool, enter your Google Sheet ID when prompted

> ⚠️ **Important:** The `credentials.json` file is already included in `.gitignore` — **never commit this file to GitHub**.

---

## 📁 Project Structure

```text
livetiktokarchitect/
├── tiktoklive.js       # Main application file
├── package.json        # Dependencies
├── credentials.json    # Google credentials (DO NOT COMMIT)
└── README.md
```

---

## 🔧 Configuration

You can customize the following settings inside `tiktoklive.js`:

| Variable        | Default | Description                                      |
| --------------- | ------- | ------------------------------------------------ |
| `PORT`          | `3000`  | Web server port                                  |
| `EXCHANGE_RATE` | `400`   | Conversion rate: 1 Coin = N local currency units |

---

## 📞 Support

* Zalo: 0345752055
* Website: ttai207.io.vn

---

## ⚠️ Disclaimer

This tool uses the `tiktok-live-connector` library to establish a WebSocket connection with TikTok Live. Make sure the target TikTok account is actively livestreaming before using the application.
