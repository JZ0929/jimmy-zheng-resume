# 鄭宇君 Jimmy Zheng — 個人履歷網站 (Personal Resume Website)

一個乾淨、響應式、支援雙語切換（繁體中文／English）與列印輸出 PDF 的純靜態單頁履歷網站，可直接部署至 **GitHub Pages**。

## 專案結構 (Project Structure)

```text
jimmy-zheng-resume/
├── index.html    # 語意化 HTML5 履歷頁面結構與中英雙語資料屬性
├── styles.css    # 響應式版面設計、色彩系統與列印樣式 (@media print)
├── script.js     # 原生 JavaScript 互動功能（語言切換、經歷篩選、複製聯絡資訊、列印、捲動動畫）
└── README.md     # 專案說明與 GitHub Pages 部署指南
```

## 主要功能 (Features)

- **純靜態零相依 (Zero Dependencies)**：使用純 HTML5、CSS3 與 Vanilla JavaScript，無需建置工具或外部套件即可執行。
- **雙語即時切換 (Bilingual Toggle)**：預設為繁體中文，點擊右上角語言按鈕可即時切換為英文介面。
- **可篩選工作經歷時間軸 (Filterable Experience Timeline)**：支援依「全部經歷」、「醫療與營運」、「行銷與數位」、「業務與早期歷練」篩選。
- **一鍵複製聯絡方式 & 列印 / PDF 輸出**：支援複製 Email，並內建專為 A4 履歷最佳化的列印樣式。
- **無障礙與 RWD 響應式設計**：支援桌機、平板與手機瀏覽，提供跳至主要內容連結與鍵盤導覽支援。

---

## 本機預覽 (Local Preview)

在專案資料夾中直接用瀏覽器開啟 `index.html`，或使用任一簡易 HTTP 伺服器預覽：

```bash
# 使用 Python 內建伺服器
python -m http.server 8080
```

接著在瀏覽器開啟 `http://localhost:8080`。

---

## 部署至 GitHub Pages (GitHub Pages Deployment)

以下提供兩種部署方式，擇一即可完成上線。

### 方法一：使用 Git CLI 部署 (Deploy via Git CLI)

1. 在 GitHub 建立一個新的公開儲存庫（Repository），例如 `jimmy-zheng-resume`（請勿勾選初始化 README，或稍後合併）。
2. 在本機進入專案資料夾並初始化 Git：

```bash
cd jimmy-zheng-resume
git init
git add index.html styles.css script.js README.md
git commit -m "Initial commit: Jimmy Zheng resume website"
git branch -M main
git remote add origin https://github.com/<你的GitHub帳號>/jimmy-zheng-resume.git
git push -u origin main
```

3. 前往 GitHub 儲存庫頁面：
   - 點選 **Settings（設定）** → 左側選單 **Pages**。
   - 在 **Build and deployment** 的 **Source** 選擇 **Deploy from a branch**。
   - **Branch** 選擇 `main`，資料夾選擇 `/ (root)`，點擊 **Save**。
4. 等待約 1–2 分鐘後，頁面頂端會顯示網站網址：`https://<你的GitHub帳號>.github.io/jimmy-zheng-resume/`。

---

### 方法二：透過 GitHub 網頁介面直接上傳 (Deploy via GitHub Web UI)

1. 登入 GitHub，點擊右上角 **+** → **New repository**。
2. 輸入儲存庫名稱（例如 `jimmy-zheng-resume`），選擇 **Public**，點擊 **Create repository**。
3. 在新建立的儲存庫頁面，點擊 **uploading an existing file**（或點選 **Add file** → **Upload files**）。
4. 將本資料夾中的 4 個檔案拖曳上傳：
   - `index.html`
   - `styles.css`
   - `script.js`
   - `README.md`
5. 在下方 **Commit changes** 填寫訊息後，點擊 **Commit changes**。
6. 點選儲存庫上方的 **Settings** → 左側 **Pages**：
   - **Source** 選擇 **Deploy from a branch**。
   - **Branch** 選擇 `main` 與 `/ (root)`，點擊 **Save**。
7. 重新整理頁面取得部署後的 `https://<你的GitHub帳號>.github.io/jimmy-zheng-resume/` 網址即可瀏覽。
