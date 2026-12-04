// 產生「網站作品表單.xlsx」：所有作品一列，已有的資料會預先填好。
// 用法：node scripts/make-form.mjs "<輸出.xlsx>" "<作品影片及圖片 資料夾（用來顯示原始檔完整路徑）>"
// 會把目前網站上的內容（.md 與 youtube-ids.json）帶進表單，所以隨時可以重新產生、再填、再匯入。
import ExcelJS from 'exceljs';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { CATEGORY_LABEL, COLS, SHOWREEL_LABEL, urlFromVideoRef } from './form-columns.mjs';
import { showreels, works } from './works-manifest.mjs';

const out = process.argv[2];
const srcRoot = (process.argv[3] ?? '').replace(/[\\/]+$/, '');
if (!out) {
  console.error('用法: node scripts/make-form.mjs "<輸出.xlsx>" "<原始影片資料夾>"');
  process.exit(1);
}
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ids = JSON.parse(readFileSync(join(ROOT, 'src/data/youtube-ids.json'), 'utf8'));
const winPath = (f) => (srcRoot ? `${srcRoot}\\${f.replace(/\//g, '\\')}` : f);
const url = urlFromVideoRef;

function readMd(slug) {
  const p = join(ROOT, 'src/content/works', `${slug}.md`);
  if (!existsSync(p)) return {};
  const m = readFileSync(p, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? YAML.parse(m[1]) ?? {} : {};
}

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet('作品表單', { views: [{ state: 'frozen', xSplit: 5, ySplit: 1 }] });
ws.columns = COLS.map((c) => ({ header: c.header, key: c.key, width: c.width }));

const rows = [];
for (const s of showreels) {
  rows.push({
    category: SHOWREEL_LABEL, year: '', slug: s.slug, file: winPath(s.file),
    titleZh: s.title.zh, titleEn: s.title.en, youtube: url(ids[s.slug]),
  });
}
for (const w of works) {
  const d = readMd(w.slug);
  const hasVariants = (w.variants ?? []).length > 0;
  rows.push({
    category: CATEGORY_LABEL[d.category ?? w.category],
    year: String(d.year ?? w.year),
    slug: w.slug,
    file: hasVariants
      ? `（${w.variants.length} 個版本，YouTube 網址請依序貼 ${w.variants.length} 行：${w.variants.map((v) => v.label).join(' / ')}）\n` +
        w.variants.map((v) => `${v.label}: ${winPath(v.file)}`).join('\n')
      : w.file ? winPath(w.file) : '（沒有原始影片檔，只有線上連結）',
    titleZh: d.title?.zh ?? w.title.zh,
    titleEn: d.title?.en ?? w.title.en,
    tags: (d.tags ?? []).join(', '),
    youtube: hasVariants ? w.variants.map((v) => url(ids[v.key])).join('\n') : url(ids[w.slug]),
    subtitleZh: d.subtitle?.zh ?? '', subtitleEn: d.subtitle?.en ?? '',
    software: (d.software ?? []).join(', '),
    roleZh: d.role?.zh ?? '', roleEn: d.role?.en ?? '',
    creditsZh: d.credits?.zh ?? '', creditsEn: d.credits?.en ?? '',
    descZh: d.description?.zh ?? '', descEn: d.description?.en ?? '',
    featured: d.featured ? '是' : '否',
    draft: d.draft ? '是' : '否',
  });
}
rows.forEach((r) => ws.addRow(r));

// ── 樣式 ──
const head = ws.getRow(1);
head.height = 34;
head.eachCell((cell, i) => {
  const col = COLS[i - 1];
  cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: col.key_col ? 'FFC0392B' : col.locked ? 'FF7F8C8D' : 'FF2C3E50' } };
  cell.alignment = { vertical: 'middle', wrapText: true };
});
ws.eachRow((row, n) => {
  if (n === 1) return;
  row.alignment = { vertical: 'top', wrapText: true };
  COLS.forEach((c, i) => {
    const cell = row.getCell(i + 1);
    if (c.locked) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEEEEE' } };
      cell.font = { color: { argb: 'FF7F8C8D' }, size: 9 };
    }
    if (c.key_col) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF6CC' } };
  });
  const cat = row.getCell(1).value;
  if (cat !== SHOWREEL_LABEL) {
    row.getCell(1).dataValidation = { type: 'list', allowBlank: false, formulae: ['"主要,3D商業作品,3D個人作品,MG和剪輯"'] };
    for (const k of ['featured', 'draft']) {
      const idx = COLS.findIndex((c) => c.key === k) + 1;
      row.getCell(idx).dataValidation = { type: 'list', allowBlank: true, formulae: ['"是,否"'] };
    }
  }
});
ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows.length + 1, column: COLS.length } };

const help = wb.addWorksheet('填寫說明');
help.getColumn(1).width = 100;
[
  '網站作品表單：填寫說明',
  '',
  '【你只需要做的事】',
  '1. 把每支影片上傳到 YouTube，隱私設定選「不公開」，並確認「允許嵌入」是開啟的。',
  '2. 把網址貼進紅色標題的「YouTube 網址 ★」欄（黃底）。可以分批填，沒填的作品網站上只會顯示封面。',
  '3. 其他欄位都是選填：作品名稱、Hashtag、說明等，想補再補。空白代表「不變更」。',
  '4. 存檔（直接存成 .xlsx 即可），然後告訴我，我會匯入並更新網站。',
  '',
  '【欄位說明】',
  '・灰色欄位（代號、原始影片）請勿修改，我靠「代號」對應作品。',
  '・分類請用下拉選單選：主要 / 3D商業作品 / 3D個人作品 / MG和剪輯。',
  '・年份：網站依年份由新到舊排列。',
  '・Hashtag：用逗號分隔，不用加 #，例如：金賓, JimBeam。同樣 Hashtag 的作品可在網站上一鍵篩選。',
  '・使用軟體：用逗號分隔，例如：Blender, After Effects。',
  '・說明：段落之間空一行（Excel 裡按 Alt+Enter 換行，連按兩次就是空一行）。',
  '・放首頁精選：目前只有「主要」三件是「是」。',
  '・不要上線：填「是」這件作品就不會出現在網站上（資料保留）。',
  '・多版本作品（例如 Polish CB Logo 有 Black / Normal / White）：在 YouTube 網址欄「依序貼 3 行」，每行一個網址（Excel 裡 Alt+Enter 換行）。',
  '・Showreel（表單最上面兩列）只需要填 YouTube 網址。',
  '',
  '【注意】Core、PTSD、Our Expo 已預先填了舊的 YouTube 連結（來自你的作品集 PDF），如果你重新上傳了新版本，直接覆蓋即可。',
].forEach((t, i) => {
  const c = help.getCell(i + 1, 1);
  c.value = t;
  c.alignment = { wrapText: true, vertical: 'top' };
  if (t.startsWith('【') || i === 0) c.font = { bold: true, size: i === 0 ? 14 : 11 };
});

await wb.xlsx.writeFile(out);
console.log(`已產生 ${out}（${rows.length} 列）`);
