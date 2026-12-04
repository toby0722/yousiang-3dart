# YouSiang_3DArt

陳宥翔的 3D 作品集網站。Astro 7 靜態網站，深色極簡風，中文為主、可切換英文。

## 指令

| 指令 | 說明 |
|---|---|
| `npm install` | 安裝套件（第一次） |
| `npm run dev` | 本機開發，http://localhost:4321 |
| `npm run build` | 建置到 `dist/` |
| `npm run preview` | 預覽建置結果 |

## 專案結構

```
src/
├─ content/works/*.md   ← 每個作品一個檔案（要新增/刪除作品改這裡）
├─ assets/              ← 壓縮後的圖片（原圖不進 git）
├─ data/
│  ├─ site.ts           ← 姓名、職稱、Email、社群、About、經歷
│  └─ showreels.ts      ← Showreel 影片清單
├─ i18n/ui.ts           ← 介面文字（中/英）
├─ views/               ← 各頁內容（中英共用）
├─ pages/               ← 路由：根目錄 = 中文，en/ = 英文
├─ components/ layouts/ styles/
scripts/optimize-images.mjs   ← 原圖 → webp 壓縮腳本
```

## 常見工作

**新增 Showreel**：在 `src/data/showreels.ts` 的陣列加一筆（YouTube 或 Vimeo ID）。

**新增作品**：
1. 複製 `src/content/works/core.md`，改檔名（檔名 = 網址，例如 `my-work.md` → `/works/my-work/`）。
2. 修改 frontmatter：中英標題、分類、軟體、說明、`order`。
3. 圖片先用腳本壓縮（見下），再把路徑填進 `cover` 與 `gallery`。
4. 想暫時隱藏某個作品：加 `draft: true`；不要放在首頁：`featured: false`。

**壓縮圖片**（原圖很大，請勿直接放進 repo）：
在 `scripts/optimize-images.mjs` 的 `JOBS` 加入新圖的對應，然後執行
`node scripts/optimize-images.mjs "<原始資料夾路徑>"`，會輸出 2400px 寬的 webp 到 `src/assets/`。

**改文字 / 加社群連結 / 放履歷連結**：改 `src/data/site.ts`。
履歷 PDF 內含電話與地址，公開前請先做去識別化版本。

## 版本控管（Git 流程）

- `main`：永遠是可上線的版本，**不直接在上面開發**。
- 每個功能開一條分支：`feat/<名稱>`、`fix/<名稱>`、`content/<名稱>`（新增作品用）。
- Commit 訊息前綴：`feat:` 新功能、`fix:` 修正、`style:` 視覺、`content:` 作品與文字、`docs:` 文件、`chore:` 雜項。
- 分支完成後開 Pull Request 合併回 `main`；合併後自動部署。
- 重要里程碑打 tag：`v0.1`、`v1.0`…

```bash
git switch -c content/add-new-work
# ...修改...
git add -A && git commit -m "content: add new work"
git push -u origin content/add-new-work   # 然後到 GitHub 開 Pull Request
```

## 部署到 GitHub Pages

1. 在 GitHub 建立 repo，把本專案推上去。
2. Repo → Settings → Pages → Source 選 **GitHub Actions**。
3. 推送到 `main` 後，`.github/workflows/deploy.yml` 會自動建置並發布。
   網址與子路徑（`/<repo名稱>/`）由 workflow 自動帶入，不用改設定。

## 注意

- 字體（Jost、Noto Sans TC）從 Google Fonts 載入。
- 影片採「點擊才載入」，使用 youtube-nocookie.com。
- 沒有封面圖的作品，若有 YouTube 影片，卡片會自動用影片縮圖。
