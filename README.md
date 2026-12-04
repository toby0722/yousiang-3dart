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
scripts/works-manifest.mjs    ← 要放上網站的作品清單
scripts/build-works.mjs       ← 影片壓縮 + 封面 + 建立作品 .md
scripts/optimize-images.mjs   ← 原圖 → webp 壓縮腳本（作品內頁的靜態圖）
public/videos/                ← 壓縮後的網頁版影片
```

## 常見工作

**作品怎麼排序**：分類依序「主要（只放 Core、PTSD）→ 商業作品 → 個人作品」，每個分類下再依品牌標籤（tags 的第一個）分區，區內年份由新到舊；沒有標籤的歸在「其他」。同一年內看 `order`（小的在前，由 `npm run sort:works` 編排）。

**影片一律放 YouTube（不公開連結）**：保留你上傳的原始畫質，網站只內嵌播放器，點擊後才載入。
原始影片檔不會進 git，也不會被腳本修改。

**新增作品**：
1. 在 `scripts/works-manifest.mjs` 加一筆（slug、原始檔路徑、分類、年份、標題、hashtag）。
2. 執行 `npm run build:works -- "<原始資料夾路徑>"`（需要 ffmpeg，可用環境變數 `FFMPEG` 指定路徑）。
   它會量測影片比例、**直接從原檔擷取封面**到 `src/assets/works/<slug>/`、並建立 `src/content/works/<slug>.md`。
   **已存在的 .md 與封面不會被覆蓋**，所以你補的內文不會被洗掉（要重擷取封面加 `--force`）。
3. 之後的資料（YouTube 網址、名稱、Hashtag、說明…）都用**一份 Excel 表單**處理，見下方「作品表單」。
   還沒填網址的作品，頁面會先只顯示封面。
4. 暫時隱藏作品：`draft: true`；放到首頁：`featured: true`（目前只有「主要」作品在首頁）。

**素材與表單的固定位置**：雲端硬碟 `G:\我的雲端硬碟\15.作品集網站`（位置寫在 `scripts/paths.mjs`，可用環境變數 `PORTFOLIO_DRIVE` 覆蓋）。
- `網站作品表單.xlsx`：**全站只有這一份表單**，不再有版本號；之後都修改這一份，由我讀取並覆蓋它。
- 影片與圖片依網站分類整理：`00_Showreel`、`01_主要作品`、`02_商業作品/<品牌>/`、`03_個人作品/<年份>/`、`04_首頁與關於我`。
  每個作品資料夾與影片檔名都用網站上的作品標題；資料夾裡有影片、`封面.webp`、`網站用圖/`、`原始圖片/`。新增作品後執行 `npm run export:assets`（先加 `-- --dry` 預覽）補檔，已存在的檔案會跳過。
- 流程：你在表單裡填 → 告訴我 → 我先 `import:form` 匯入，再 `make:form` 覆蓋更新。重新產生前會自動把舊檔備份到 `_舊版備份/`。
- 表單的排序與網站一致：Showreel → 主要 → 商業作品（品牌順序）→ 個人作品（年份新到舊）。

**作品表單**（一份 `網站作品表單.xlsx`，所有作品一列）：
- 產生／更新：`npm run make:form`（預設覆蓋上面那一份，會把網站目前的內容預先填入，可重複執行；也可指定 `-- "<輸出.xlsx>" "<原始影片資料夾>"`）。
- 填寫：影片上傳 YouTube（不公開、允許嵌入）後，把網址貼進「YouTube 網址 ★」欄；其餘欄位選填，**空白＝不變更**。
- 匯入：`npm run import:form`（預設讀上面那一份；先加 `-- --dry` 可試跑）。YouTube ID 寫入 `src/data/youtube-ids.json`，
  其他欄位寫入各作品 `.md` 的 frontmatter（正文不動）。
- 多版本作品（例如 Polish CB Logo：Black / Normal / White）在 `.md` 用 `videos:` 列出版本，
  表單的網址欄依序貼多行即可。
- 網址欄除了 YouTube，也可以貼 **Vimeo**（公開或允許嵌入的連結）。Vimeo 在 `youtube-ids.json` 記成 `vimeo:<數字>`。
- 表單裡有**刪除線**的列＝要拿掉的作品；匯入會略過它，請告訴我，由我移除檔案。
- 新作品如果沒有原始影片檔（只有線上連結），在 manifest 用 `file: null`，封面從影片平台取圖放到 `src/assets/works/<slug>/cover.webp`。

**品牌分組與排序**：`npm run sort:works`（先加 `--dry` 可預覽）。
標題開頭是品牌名（`JimBeam活動回顧｜…`）的作品，會自動把品牌 Tag 放在第一個，並在同一「分類＋年份」內排在一起；
標題含「動畫」的排前面。新增品牌：在 `scripts/sort-works.mjs` 的 `BRANDS` 加一筆。新增或改標題後記得再跑一次。
商業作品頁的品牌標籤順序（Felifun → Minus196 → JimBeam → Auchentoshan → Kakubin → Horoyoi → 其他品牌 → 其他）
寫在 `src/lib/works.ts` 的 `BRAND_ORDER`，要調整順序改那裡。

**頁面轉場**：用瀏覽器內建的跨頁 View Transitions（`global.css` 最底下）。頁首固定不動，內容淡出淡入；
開啟「減少動態」或瀏覽器不支援時會直接換頁。

**Hashtag**：在作品的 `tags: [金賓, JimBeam]` 填品牌或系列名，同標籤的作品可在作品頁一鍵篩選。

**Before / After 對照滑桿**：在作品 `.md` 加
```yaml
compare:
  before: ../../assets/works/<slug>/02.webp   # 左邊
  after: ../../assets/works/<slug>/01.webp    # 右邊
  # beforeLabel: { zh: 基礎材質, en: Base }   （選填，預設「調整前 / 調整後」）
```
作品頁會在影片下方顯示可拖曳（也能用鍵盤左右鍵）的滑桿；目前用在 Core。

**首頁背景影片**：`public/hero/hero-N.mp4`（每段約 4 秒、靜音、720p，共約 6 MB）。
要換片段：改 `scripts/make-hero-clips.mjs` 的 `CLIPS`（來源檔與起點秒數），
執行 `node scripts/make-hero-clips.mjs "<作品影片及圖片資料夾>"`（需要 ffmpeg，可用 `FFMPEG` 指定），
數量有增減時同步改 `src/views/Home.astro` 的 `HERO_CLIPS`。
省流量或開啟「減少動態」的訪客只會看到第一支的封面。

**Showreel**：表單最上面兩列填網址，或直接填在 `src/data/youtube-ids.json`（鍵是 `showreel-3d-2025`、`showreel-2024`）。

**自己託管影片（選用）**：`npm run build:works -- "<資料夾>" --encode` 會壓縮網頁版影片到 `public/videos/`，
再在 `.md` 加 `video: { provider: local, id: <slug>.mp4 }`。但這會降畫質，且 GitHub Pages 單檔上限 100MB、整站建議 1GB，
`public/videos/` 預設不進 git。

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
- YouTube 影片採「點擊才載入」，使用 youtube-nocookie.com。
- 作品封面是從原始影片擷取的截圖。
