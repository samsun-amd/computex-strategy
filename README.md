# COMPUTEX Strategy Website

每年 COMPUTEX 南港館贈品攻略網站。提供互動式展館平面圖、推薦參觀路線、廠商贈品資訊，並支援一鍵下載 Markdown 或 PDF 版攻略。

---

## 目錄結構

```
computex-strategy/
├── server.js            # Web server（不需修改）
├── package.json         # 依賴清單（不需修改）
├── start.sh             # 啟動服務
├── stop.sh              # 停止服務
├── public/              # 網站前端（不需修改）
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── content/             # ★ 每年唯一需要修改的目錄
│   ├── 2026/
│   │   ├── strategy.md  # 攻略內文（Markdown 格式）
│   │   └── meta.json    # 年份基本資訊
│   └── 2027/            # 新增下一年：只需建立此目錄
│       ├── strategy.md
│       └── meta.json
└── README.md
```

---

## 快速開始

### 環境需求

- **Node.js 18+**（確認：`node --version`）
- **npm 8+**（確認：`npm --version`）
- Ubuntu / Debian 推薦安裝 `libgbm-dev`（puppeteer PDF 所需）：
  ```bash
  sudo apt install -y libgbm-dev libnss3 libatk-bridge2.0-0 libdrm2 libxkbcommon0
  ```

### 1. 啟動服務

```bash
chmod +x start.sh stop.sh
./start.sh
```

首次執行會自動安裝 npm 依賴（含 puppeteer 附帶的 Chromium，約 300MB，請等待）。

服務啟動後，同網域使用者可透過以下網址存取：

```
http://<server-IP>:3000
```

服務由 systemd 管理，**主機重開後自動啟動**。

### 2. 停止服務

```bash
./stop.sh
```

---

## 每年維護指引（不懂程式的人也能做）

### 新增下一年的攻略

1. 在 `content/` 下建立新年份目錄：
   ```bash
   mkdir -p content/2027
   ```

2. 建立 `content/2027/meta.json`：
   ```json
   {
     "year": 2027,
     "title": "COMPUTEX 2027 南港館贈品攻略",
     "subtitle": "TaiNEX 1 ＋ TaiNEX 2 最佳領獎路線",
     "dates": "2027 年 X 月 X–X 日",
     "venue": "台北南港展覽館一館、二館",
     "theme": "（當年主題）",
     "updated": "2027-05-XX"
   }
   ```

3. 建立 `content/2027/strategy.md`，內容為 Markdown 格式的攻略文字（可參考 `content/2026/strategy.md`）。

4. 重新啟動服務（讓新年份出現在網站）：
   ```bash
   ./stop.sh && ./start.sh
   ```

### 更新現有年份的攻略

直接編輯 `content/YYYY/strategy.md`，**無需重啟服務**，下次開啟網頁即自動讀取最新內容。

---

## 更改預設 Port

```bash
PORT=8080 ./start.sh
```

或在服務已建立後修改 `~/.config/systemd/user/computex-strategy.service` 中的 `Environment=PORT=XXXX`，再執行：

```bash
systemctl --user daemon-reload
systemctl --user restart computex-strategy
```

---

## 常用管理指令

| 操作 | 指令 |
|------|------|
| 啟動服務 | `./start.sh` |
| 停止服務 | `./stop.sh` |
| 查看服務狀態 | `systemctl --user status computex-strategy` |
| 查看即時 log | `journalctl --user -u computex-strategy -f` |
| 重啟服務 | `systemctl --user restart computex-strategy` |

---

## 下載功能說明

網站提供兩種格式下載：

| 格式 | 說明 |
|------|------|
| **Markdown**（.md） | 純文字攻略，不含圖片，適合儲存或再編輯 |
| **PDF**（.pdf） | 含展館平面圖的完整版，由 puppeteer 產生（約 10~30 秒） |

PDF 下載首次點擊需等待約 10~30 秒（Chromium 啟動時間），請耐心等候。

---

## 疑難排解

### 服務無法啟動

```bash
journalctl --user -u computex-strategy -n 50
```

### PDF 下載失敗

缺少 Chromium 依賴庫：

```bash
sudo apt install -y libgbm-dev libnss3 libatk-bridge2.0-0 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxrandr2
```

### Port 衝突

確認 port 是否被佔用：

```bash
ss -tlnp | grep 3000
```

更換 port：`PORT=8080 ./start.sh`

### 重新安裝依賴

```bash
rm -rf node_modules
./start.sh
```

---

## 注意事項

- 攻略內容僅供參考，以廠商現場公告為準
- 每年展前 2~3 天各廠商會陸續公告活動細節，請同步更新 `strategy.md`
- 服務預設監聽 `0.0.0.0:3000`，同網段使用者均可存取
