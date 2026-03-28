# 🌿 PBL 課程規劃助手

專為菁湖非營利幼兒園設計的 **專題式學習（PBL）課程規劃網頁工具**。

協助教保服務人員針對「已選定主題」進行深度課程規劃，深度整合台灣幼兒園教保活動課程大綱六大領域，支援混齡班設計，最終輸出 .docx 格式課程規劃表。

---

## ✨ 功能特色

- **6 步驟引導式規劃** — 從班級設定到完整課程，逐步完成
- **AI 課程顧問** — 每個步驟都有 AI 即時分析並提供具體建議
- **六大領域深度整合** — 完整對應課綱目標，自動提示遺漏領域
- **混齡班支援** — 3-4、4-5、5-6 歲差異化目標設計
- **一鍵輸出 .docx** — 完整課程規劃表，包含六大領域對照、學習歷程、評量計畫

---

## 🚀 部署到 GitHub Pages（一次性設定）

### 步驟 1：建立 GitHub Repository

1. 前往 [github.com](https://github.com) 登入
2. 點擊右上角「+」→「New repository」
3. Repository name 填入：`pbl-tool`（或任意名稱）
4. 選擇 **Public**（GitHub Pages 免費版需要）
5. 點擊「Create repository」

### 步驟 2：上傳程式碼

在你的電腦開啟終端機，執行：

```bash
# 進入專案資料夾
cd pbl-tool

# 初始化 git
git init
git add .
git commit -m "Initial commit: PBL 課程規劃助手"

# 連結到你的 GitHub repo（把 YOUR_USERNAME 換成你的 GitHub 帳號）
git remote add origin https://github.com/YOUR_USERNAME/pbl-tool.git
git branch -M main
git push -u origin main
```

### 步驟 3：啟用 GitHub Pages

1. 前往你的 repo 頁面
2. 點擊上方「Settings」
3. 左側選單點「Pages」
4. Source 選擇 **「GitHub Actions」**
5. 儲存

### 步驟 4：等待部署完成

Push 程式碼後，GitHub Actions 會自動建置並部署（約 2-3 分鐘）。

完成後網址為：
```
https://YOUR_USERNAME.github.io/pbl-tool/
```

---

## 🔑 使用工具

開啟網頁後，需要在右上角輸入 **Anthropic API Key** 才能使用 AI 顧問功能。

API Key 申請：[console.anthropic.com](https://console.anthropic.com)

> API Key 只存在你的瀏覽器，不會上傳到任何伺服器。

---

## 📁 專案結構

```
pbl-tool/
├── .github/workflows/deploy.yml  # 自動部署設定
├── public/index.html              # HTML 入口
├── src/
│   ├── App.js                     # 主要 UI 元件
│   ├── index.js                   # React 入口
│   ├── data/curriculum.js         # 六大領域課綱資料
│   ├── hooks/useAI.js             # Anthropic API 整合
│   └── utils/docxGenerator.js     # .docx 文件生成
└── package.json
```

---

## 🛠️ 本地開發

```bash
npm install --legacy-peer-deps
npm start
```

開啟 http://localhost:3000 即可預覽。

---

**財團法人三之三生命教育基金會 · 菁湖非營利幼兒園**
