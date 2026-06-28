const { WebcastPushConnection } = require("tiktok-live-connector");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const readline = require("readline");
const C = {
    cyan: "\x1b[36m",
    yellow: "\x1b[33m",
    green: "\x1b[32m",
    magenta: "\x1b[35m",
    red: "\x1b[31m",
    reset: "\x1b[0m",
    bold: "\x1b[1m"
};
// --- KHỞI TẠO HỆ THỐNG ---
let GoogleSpreadsheet, JWT;
try {
    const gs = require('google-spreadsheet');
    GoogleSpreadsheet = gs.GoogleSpreadsheet;
    const ga = require('google-auth-library');
    JWT = ga.JWT;
} catch (e) {
    console.log("⚠️ Chế độ rút gọn: Thiếu thư viện Google Spreadsheet.");
}

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = 3000;
const EXCHANGE_RATE = 400; // 1 Xu = 400 VNĐ

let doc = null;
let metrics = { viewers: 0, comments: 0, gifts: 0, follows: 0, totalXu: 0, inventory: {} };

// --- GIAO DIỆN WEB ULTIMATE ---
app.get("/", (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="UTF-8">
        <title>Tạp Hóa Dev | Ultimate Live Dashboard</title>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap" rel="stylesheet">
        <style>
            :root { 
                --bg: #0b0e14; --card: #151921; --accent: #3d8aff; 
                --gift: #ff4d4d; --follow: #2ecc71; --money: #f1c40f; 
                --text: #e6edf3; --border: rgba(255,255,255,0.1);
            }
            * { box-sizing: border-box; }
            body { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--text); margin: 0; display: flex; height: 100vh; overflow: hidden; }
            
            /* Sidebar Styling */
            #sidebar { width: 360px; padding: 25px; border-right: 1px solid var(--border); background: var(--card); display: flex; flex-direction: column; overflow-y: auto; }
            .brand { background: linear-gradient(135deg, #0062ff 0%, #003db3 100%); padding: 20px; border-radius: 16px; text-align: center; margin-bottom: 20px; box-shadow: 0 10px 20px rgba(0,0,0,0.3); }
            .brand h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 1px; }
            
            .money-panel { background: rgba(241, 196, 15, 0.08); border: 1px solid var(--money); border-radius: 16px; padding: 20px; text-align: center; margin-bottom: 20px; }
            .money-panel h2 { margin: 0; font-size: 11px; color: var(--money); text-transform: uppercase; letter-spacing: 2px; }
            .money-panel p { margin: 10px 0 0; font-size: 28px; font-weight: 800; text-shadow: 0 0 10px rgba(241,196,15,0.3); }

            .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
            .stat-item { background: rgba(255,255,255,0.03); border: 1px solid var(--border); padding: 15px; border-radius: 12px; text-align: center; transition: 0.3s; }
            .stat-item span { font-size: 11px; color: #8b949e; display: block; margin-bottom: 5px; }
            .stat-item b { font-size: 20px; color: var(--accent); }

            .inventory-box { background: rgba(0,0,0,0.2); border: 1px solid var(--border); border-radius: 12px; padding: 15px; flex-grow: 1; }
            .inventory-box h3 { font-size: 13px; margin: 0 0 12px 0; display: flex; align-items: center; gap: 8px; }

            /* List Panel Styling */
            .panel { flex: 1; display: flex; flex-direction: column; border-right: 1px solid var(--border); }
            .panel-header { padding: 20px; font-weight: 800; font-size: 14px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
            .list-area { flex: 1; overflow-y: auto; padding: 15px; display: flex; flex-direction: column-reverse; gap: 10px; }

            /* Message Cards */
            .card { background: #1c2128; border: 1px solid var(--border); padding: 12px; border-radius: 12px; display: flex; align-items: center; gap: 12px; animation: fadeInUp 0.4s ease; }
            .avatar { width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--border); object-fit: cover; }
            .card-info { flex: 1; }
            .card-info b { font-size: 13px; color: var(--accent); }
            .card-info p { margin: 3px 0 0; font-size: 13px; color: #c9d1d9; }
            .gift-badge { background: var(--money); color: #000; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px; margin-left: 5px; }
            
            .card.gift-card { border-left: 4px solid var(--gift); background: rgba(255, 77, 77, 0.05); }
            .card.follow-card { border-left: 4px solid var(--follow); background: rgba(46, 204, 113, 0.05); }

            @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            
            #audio-btn { width: 100%; padding: 12px; border-radius: 10px; border: 1px dashed #8b949e; color: #8b949e; cursor: pointer; text-align: center; margin-bottom: 15px; font-weight: 600; font-size: 12px; }
            #audio-btn.on { border-color: var(--follow); color: var(--follow); background: rgba(46, 204, 113, 0.1); }
        </style>
    </head>
    <body>
        <div id="sidebar">
            <div class="brand">
                <h1 style="margin:0">Tạp Hóa Dev</h1>
                <span style="font-size:10px; opacity:0.7">TIKTOK LIVE ARCHITECT</span>
            </div>

            <div id="audio-btn" onclick="this.classList.add('on'); this.innerText='🔊 HỆ THỐNG ÂM THANH SẴN SÀNG'">🔔 KÍCH HOẠT ÂM THANH LIVE</div>

            <div class="money-panel">
                <h2>💰 ƯỚC TÍNH THU NHẬP (VND)</h2>
                <p id="total-vnd">0 đ</p>
            </div>

            <div class="stats-grid">
                <div class="stat-item"><span>Mắt xem</span><b id="viewers">0</b></div>
                <div class="stat-item"><span>Tổng Xu</span><b id="total-xu">0</b></div>
                <div class="stat-item"><span>Follows</span><b id="follows">0</b></div>
                <div class="stat-item"><span>Quà nhận</span><b id="gifts">0</b></div>
            </div>

            <div class="inventory-box">
                <h3>📦 KÊ KHAI QUÀ TẶNG</h3>
                <div id="inv-list" style="font-size: 12px; color: #8b949e; line-height: 2;">Chưa có dữ liệu...</div>
            </div>

            <div style="margin-top:20px; font-size:11px; padding:15px; background:rgba(255,255,255,0.03); border-radius:10px;">
                <b style="color:var(--accent)">📞 HỖ TRỢ KỸ THUẬT:</b><br>
                Zalo: <a href="https://zalo.me/0345752055" style="color:#fff">0345752055</a><br>
                Web: <a href="https://ttai207.io.vn" style="color:#fff">ttai207.io.vn</a>
            </div>
        </div>

        <div class="panel">
            <div class="panel-header">💬 TRÒ CHUYỆN TRỰC TUYẾN</div>
            <div id="chat-list" class="list-area"></div>
        </div>

        <div class="panel" style="background: #0d1117;">
            <div class="panel-header" style="color: var(--gift)">🔥 QUÀ TẶNG & FOLLOW</div>
            <div id="event-list" class="list-area"></div>
        </div>

        <script src="/socket.io/socket.io.js"></script>
        <script>
            const socket = io();
            const sndGift = new Audio('https://cdn.pixabay.com/audio/2021/08/09/audio_61f5e6ef48.mp3');
            const sndFollow = new Audio('https://cdn.pixabay.com/audio/2025/06/23/audio_d4db412972.mp3');

            socket.on('update', (m) => {
                document.getElementById('viewers').innerText = m.viewers;
                document.getElementById('total-xu').innerText = m.totalXu;
                document.getElementById('follows').innerText = m.follows;
                document.getElementById('gifts').innerText = m.gifts;
                document.getElementById('total-vnd').innerText = new Intl.NumberFormat('vi-VN').format(m.totalXu * ${EXCHANGE_RATE}) + ' đ';
                
                let h = '';
                for(let k in m.inventory) h += '<div>• ' + k + ': <b style="color:#fff">x' + m.inventory[k] + '</b></div>';
                document.getElementById('inv-list').innerHTML = h || 'Chưa có dữ liệu...';
            });

            socket.on('chat-msg', (d) => {
                const item = document.createElement('div');
                item.className = 'card';
                item.innerHTML = \`
                    <img src="\${d.avatar}" class="avatar">
                    <div class="card-info">
                        <b>\${d.nickname}</b> <small style="color:#58a6ff; font-size:9px">@\${d.user}</small>
                        <p>\${d.msg}</p>
                    </div>\`;
                document.getElementById('chat-list').prepend(item);
            });

            socket.on('gift-msg', (d) => {
                sndGift.currentTime = 0; sndGift.play().catch(()=>{});
                const item = document.createElement('div');
                item.className = 'card gift-card';
                item.innerHTML = \`
                    <img src="\${d.avatar}" class="avatar">
                    <div class="card-info">
                        <b>\${d.nickname}</b> tặng <b>\${d.gift}</b>
                        <img src="\${d.icon}" style="width:20px; vertical-align:middle">
                        <span class="gift-badge">\${d.xu} Xu</span>
                        <p style="color:var(--gift); font-weight:800">SỐ LƯỢNG: x\${d.count}</p>
                    </div>\`;
                document.getElementById('event-list').prepend(item);
            });

            socket.on('follow-msg', (d) => {
                sndFollow.currentTime = 0; sndFollow.play().catch(()=>{});
                const item = document.createElement('div');
                item.className = 'card follow-card';
                item.innerHTML = \`
                    <img src="\${d.avatar}" class="avatar">
                    <div class="card-info">
                        <b>\${d.nickname}</b> <small style="color:#8b949e">@\${d.user}</small>
                        <p style="color:var(--follow); font-weight:800">VỪA THEO DÕI LIVE!</p>
                    </div>\`;
                document.getElementById('event-list').prepend(item);
            });
        </script>
    </body>
    </html>
    `);
});

// --- BACKEND LOGIC ---
async function startMonitoring() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const username = await new Promise(r => rl.question("Nhập TikTok Username: ", r));
    const sheetId = await new Promise(r => rl.question("Nhập Google Sheet ID (Enter để bỏ qua): ", r));
    rl.close();

    const target = username.trim().startsWith("@") ? username.trim() : "@" + username.trim();

    if (sheetId && GoogleSpreadsheet) {
        try {
            const creds = require('./credentials.json');
            const auth = new JWT({ email: creds.client_email, key: creds.private_key, scopes: ['https://www.googleapis.com/auth/spreadsheets'] });
            doc = new GoogleSpreadsheet(sheetId.trim(), auth);
            await doc.loadInfo();
            console.log(`Kết nối Google Sheet thành công!`);
        } catch (e) { console.log("Lỗi Sheet (Bỏ qua)"); }
    }

    const conn = new WebcastPushConnection(target);

    server.listen(PORT, () => {
        console.clear();
        console.log(C.cyan + "====================================================" + C.reset);
console.log(C.bold + C.yellow + "   CÔNG CỤ QUẢN LÝ THU NHẬP LIVESTREAM - VERSION PLUS" + C.reset);
console.log(C.cyan + "   Dashboard: " + C.reset + "http://localhost:" + PORT);
console.log(C.cyan + "   Google Sheet: " + C.reset + (doc ? C.green + "Connected " : C.red + "Disabled ") + C.reset);
console.log(C.cyan + "   Hệ thống được Quản Lý Bởi " + C.bold + C.magenta + "TaiDev" + C.reset);
console.log(C.cyan + "====================================================" + C.reset + "\n");

    });

    conn.on("chat", (d) => {
        io.emit("chat-msg", { nickname: d.nickname, user: d.uniqueId, msg: d.comment, avatar: d.profilePictureUrl });
    });

    conn.on("gift", (d) => {
        metrics.gifts++;
        metrics.inventory[d.giftName] = (metrics.inventory[d.giftName] || 0) + d.repeatCount;
        metrics.totalXu += (d.diamondCount * d.repeatCount);
        io.emit("gift-msg", { 
            nickname: d.nickname, avatar: d.profilePictureUrl, 
            gift: d.giftName, icon: d.giftIconUrl, 
            xu: d.diamondCount, count: d.repeatCount 
        });
        io.emit("update", metrics);
    });

    conn.on("follow", (d) => {
        metrics.follows++;
        io.emit("follow-msg", { nickname: d.nickname, user: d.uniqueId, avatar: d.profilePictureUrl });
        io.emit("update", metrics);
    });

    setInterval(async () => {
        try {
            const r = await conn.getRoomInfo();
            metrics.viewers = r.user_count || 0;
            io.emit("update", metrics);
        } catch(e){}
    }, 5000);

    try {
        await conn.connect();
        console.log(`✅ Đang kết nối LIVE: ${target}`);
    } catch (err) { console.log(`❌ Lỗi: ${err.message}`); }
}

startMonitoring().catch(console.error);