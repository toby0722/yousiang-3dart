// 把「YouTube 上傳清單」CSV 裡填好的網址，寫進 src/data/youtube-ids.json。
// 用法：node scripts/apply-youtube.mjs "<清單.csv>"
// CSV 需要有 slug 欄和 YouTube 網址欄（欄名含「slug」與「YouTube網址」）。已填的 ID 會被更新，空白的不會動。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const csvPath = process.argv[2];
if (!csvPath) {
  console.error('用法: node scripts/apply-youtube.mjs "<清單.csv>"');
  process.exit(1);
}
const OUT = join(dirname(fileURLToPath(import.meta.url)), '../src/data/youtube-ids.json');

// 最小 CSV 解析（支援雙引號與引號內的逗號、換行）
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const idFromUrl = (u) => {
  const s = u.trim();
  if (!s) return '';
  const m =
    s.match(/youtu\.be\/([\w-]{11})/) ||
    s.match(/[?&]v=([\w-]{11})/) ||
    s.match(/youtube\.com\/(?:shorts|embed|live)\/([\w-]{11})/) ||
    s.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
};

const rows = parseCsv(readFileSync(csvPath, 'utf8').replace(/^﻿/, ''));
const head = rows[0].map((h) => h.trim());
const iSlug = head.findIndex((h) => /slug/i.test(h));
const iUrl = head.findIndex((h) => /youtube/i.test(h) && /網址|url|link/i.test(h));
if (iSlug < 0 || iUrl < 0) {
  console.error('找不到 slug 或 YouTube網址 欄位，請確認標題列沒被改掉。');
  process.exit(1);
}

const ids = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
let updated = 0, bad = [];
for (const r of rows.slice(1)) {
  const slug = (r[iSlug] ?? '').trim();
  const raw = r[iUrl] ?? '';
  if (!slug || !raw.trim()) continue;
  const id = idFromUrl(raw);
  if (id === null) { bad.push(`${slug}: ${raw.trim()}`); continue; }
  if (ids[slug] !== id) { ids[slug] = id; updated++; }
}
writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.entries(ids).sort()), null, 2) + '\n');
console.log(`已更新 ${updated} 筆，目前共 ${Object.keys(ids).length} 支影片已設定 YouTube。`);
if (bad.length) console.log('以下網址無法辨識，請檢查：\n  ' + bad.join('\n  '));
