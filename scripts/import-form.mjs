// 把填好的「網站作品表單.xlsx」寫進網站：
//   ・YouTube 網址 → src/data/youtube-ids.json
//   ・其他欄位     → src/content/works/<代號>.md 的 frontmatter（正文不會動）
// 規則：儲存格空白 = 不變更；有填就覆蓋。
// 用法：npm run import:form [-- --dry]   （預設讀 G:/我的雲端硬碟/15.作品集網站/網站作品表單.xlsx）
// 也可指定： node scripts/import-form.mjs "<表單.xlsx>" [--dry]
import ExcelJS from 'exceljs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { CATEGORY_LABEL, COLS, SHOWREEL_LABEL, youtubeIdFromUrl } from './form-columns.mjs';
import { showreels, works } from './works-manifest.mjs';
import { FORM_PATH } from './paths.mjs';

const file = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? FORM_PATH;
const DRY = process.argv.includes('--dry');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const IDS_FILE = join(ROOT, 'src/data/youtube-ids.json');
const ids = JSON.parse(readFileSync(IDS_FILE, 'utf8'));
const labelToCategory = {
  ...Object.fromEntries(Object.entries(CATEGORY_LABEL).map(([k, v]) => [v, k])),
  // 舊版表單的分類名稱也接受
  '3D商業作品': 'commercial',
  '3D個人作品': 'personal',
};

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(file);
const ws = wb.getWorksheet('作品表單') ?? wb.worksheets[0];

// 以標題文字找欄位，使用者就算調整欄位順序也沒關係
const colIndex = {};
ws.getRow(1).eachCell((cell, i) => {
  const c = COLS.find((x) => x.header === String(cell.text).trim());
  if (c) colIndex[c.key] = i;
});
const missing = COLS.filter((c) => !(c.key in colIndex)).map((c) => c.header);
if (missing.includes('代號（請勿修改）')) {
  console.error('找不到「代號」欄，請確認標題列沒有被修改。');
  process.exit(1);
}
// 去掉前後空白與看不見的零寬字元（從網頁複製標題時常會夾帶）
const clean = (s) => String(s ?? '').replace(/[​-‍﻿]/g, '').trim();
const get = (row, key) => (colIndex[key] ? clean(row.getCell(colIndex[key]).text) : '');
// 整列或標題格有刪除線 = 這件作品要拿掉（由我手動移除檔案，匯入時跳過）
const isStruck = (row) => {
  let hit = false;
  row.eachCell({ includeEmpty: false }, (cell) => {
    const rt = cell.value && cell.value.richText;
    if (rt ? rt.some((r) => r.font?.strike) : cell.font?.strike) hit = true;
  });
  return hit;
};

const workBySlug = new Map(works.map((w) => [w.slug, w]));
const showreelSlugs = new Set(showreels.map((s) => s.slug));
const warnings = [];
let mdChanged = 0;
let idsChanged = 0;

const splitList = (s) =>
  s.split(/[,，、;；\n]+/).map((x) => x.trim().replace(/^#/, '')).filter(Boolean);

function setBi(doc, key, zh, en, { fallbackEn = false } = {}) {
  if (!zh && !en) return;
  const cur = doc[key] ?? { zh: '', en: '' };
  const nextZh = zh || cur.zh || '';
  let nextEn = en || cur.en || '';
  // 中文標題改了、英文沒填：英文先跟中文一樣，避免留下舊的英文標題
  if (fallbackEn && zh && zh !== cur.zh && !en) nextEn = nextZh;
  if (!nextEn && fallbackEn) nextEn = nextZh;
  doc[key] = { zh: nextZh, en: nextEn };
}

function setId(key, id, slug) {
  if (id === null) return;
  if (!id) return;
  if (ids[key] !== id) {
    ids[key] = id;
    idsChanged++;
  }
}

for (let n = 2; n <= ws.rowCount; n++) {
  const row = ws.getRow(n);
  const slug = get(row, 'slug');
  if (!slug) {
    if (get(row, 'titleZh')) warnings.push(`第 ${n} 列「${get(row, 'titleZh')}」沒有代號，已略過（新作品請告訴我）`);
    continue;
  }
  if (isStruck(row)) {
    console.log(`  刪除線：${slug}（已略過，不更新）`);
    continue;
  }

  // ── YouTube 網址 ──
  const rawUrls = get(row, 'youtube').split(/\r?\n/);
  const parsed = rawUrls.map((u) => ({ u: u.trim(), id: youtubeIdFromUrl(u) }));
  for (const p of parsed) if (p.u && p.id === null) warnings.push(`${slug}: 無法辨識的網址「${p.u}」`);

  if (showreelSlugs.has(slug)) {
    const first = parsed.find((p) => p.id);
    if (first) setId(slug, first.id, slug);
    continue;
  }

  const w = workBySlug.get(slug);
  const mdPath = join(ROOT, 'src/content/works', `${slug}.md`);
  if (!w || !existsSync(mdPath)) {
    warnings.push(`${slug}: 找不到對應的作品，已略過（要新增作品請告訴我）`);
    continue;
  }
  if (w.variants?.length) {
    w.variants.forEach((v, i) => setId(v.key, parsed[i]?.id, slug));
    if (parsed.filter((p) => p.u).length > w.variants.length) warnings.push(`${slug}: 網址行數多於版本數，多的已忽略`);
  } else {
    const first = parsed.find((p) => p.id);
    if (first) setId(slug, first.id, slug);
  }

  // ── md frontmatter ──
  const raw = readFileSync(mdPath, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) {
    warnings.push(`${slug}: .md 格式無法解析`);
    continue;
  }
  const doc = YAML.parse(m[1]) ?? {};
  const before = JSON.stringify(doc);

  const cat = get(row, 'category');
  if (cat) {
    if (labelToCategory[cat]) doc.category = labelToCategory[cat];
    else warnings.push(`${slug}: 不認得的分類「${cat}」`);
  }
  const year = get(row, 'year');
  if (year) doc.year = String(year);

  setBi(doc, 'title', get(row, 'titleZh'), get(row, 'titleEn'), { fallbackEn: true });
  setBi(doc, 'subtitle', get(row, 'subtitleZh'), get(row, 'subtitleEn'));
  setBi(doc, 'role', get(row, 'roleZh'), get(row, 'roleEn'));
  setBi(doc, 'credits', get(row, 'creditsZh'), get(row, 'creditsEn'));
  setBi(doc, 'description', get(row, 'descZh'), get(row, 'descEn'));

  const tags = get(row, 'tags');
  if (tags) doc.tags = splitList(tags);
  const software = get(row, 'software');
  if (software) doc.software = splitList(software);

  for (const [key, field] of [['featured', 'featured'], ['draft', 'draft']]) {
    const v = get(row, key);
    if (v !== '是' && v !== '否') continue;
    const want = v === '是';
    if (want !== Boolean(doc[field])) doc[field] = want;
  }

  if (JSON.stringify(doc) !== before) {
    mdChanged++;
    if (DRY) {
      const was = JSON.parse(before);
      const keys = Object.keys(doc).filter((k) => JSON.stringify(doc[k]) !== JSON.stringify(was[k]));
      console.log(`  會更新：${slug}（${keys.join(', ')}）`);
    }
    if (!DRY) writeFileSync(mdPath, `---\n${YAML.stringify(doc, { lineWidth: 0 })}---\n${m[2]}`);
  }
}

if (!DRY) {
  writeFileSync(IDS_FILE, JSON.stringify(Object.fromEntries(Object.entries(ids).sort()), null, 2) + '\n');
}
console.log(`${DRY ? '[試跑，未寫入] ' : ''}作品檔更新 ${mdChanged} 件；YouTube 影片 ${idsChanged} 筆變更，目前共 ${Object.keys(ids).length} 筆。`);
if (warnings.length) console.log('請檢查：\n  ' + warnings.join('\n  '));
