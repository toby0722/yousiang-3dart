// 把網站用到的所有影片與圖片，依網站的分類概念整理（複製）到雲端硬碟「15.作品集網站」。
// 用法：npm run export:assets [-- --dry]      （--dry 只列計畫與總容量，不複製）
// 已存在且大小相同的檔案會跳過，所以可以重複執行、新增作品後再跑一次補檔。
// 原始檔不會被移動或修改。位置見 scripts/paths.mjs。
//
// 產生的結構：
//   00_Showreel/
//   01_主要作品/<作品>/
//   02_商業作品/<序號>_<品牌>/<年份>_<作品>/
//   03_個人作品/<年份>/<作品>/
//   04_首頁與關於我/（首頁背景輪播片段、個人照）
// 每個作品資料夾：影片（原檔名）、封面.webp（網站封面）、網站用圖/（網站內頁的圖）、原始圖片/（未壓縮原圖）
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, statfsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { works, showreels } from './works-manifest.mjs';
import { DRIVE_DIR, SRC_IMAGES, SRC_VIDEOS } from './paths.mjs';
import { ROOT, sortedWorks } from './site-order.mjs';

const DRY = process.argv.includes('--dry');
// 資料夾名稱：去掉 emoji 與不合法字元、最多 36 字（避免超出 Windows 路徑長度）
const safe = (s, max = 36) =>
  String(s)
    .replace(/[\u{10000}-\u{10FFFF}☀-➿️]/gu, '')
    .replace(/[\\/:*?"<>|]/g, '｜')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
    .replace(/[. ]+$/, '');
const CAT_DIR = { main: '01_主要作品', commercial: '02_商業作品', personal: '03_個人作品' };
// 作品代號 → 作品集圖檔底下存放原圖的資料夾
const IMAGE_DIRS = { core: 'Core', ptsd: 'PTSD', 'our-expo': 'Expo' };

/** @type {{from:string,to:string}[]} */
const plan = [];
const missing = [];
const add = (from, to) => {
  if (!existsSync(from)) return missing.push(from);
  plan.push({ from, to });
};
const addDir = (fromDir, toDir, filter = () => true) => {
  if (!existsSync(fromDir)) return missing.push(fromDir);
  for (const f of readdirSync(fromDir)) if (statSync(join(fromDir, f)).isFile() && filter(f)) add(join(fromDir, f), join(toDir, f));
};

// ── Showreel ──
for (const s of showreels) {
  const dir = join(DRIVE_DIR, '00_Showreel');
  add(join(SRC_VIDEOS, s.file), join(dir, basename(s.file)));
  add(join(ROOT, 'src/assets/showreel', `${s.slug}.webp`), join(dir, `${s.title.zh}_封面.webp`));
}

// ── 作品 ──
const sorted = sortedWorks(works);
const brands = [...new Set(sorted.filter((w) => w.category === 'commercial' && w.brand).map((w) => w.brand))];
const used = new Set();
for (const w of sorted) {
  const name = safe(w.d.title?.zh ?? w.title.zh);
  let dir;
  if (w.category === 'commercial') {
    const bi = brands.indexOf(w.brand);
    const brandDir = w.brand ? `${String(bi + 1).padStart(2, '0')}_${safe(w.brand)}` : '99_其他';
    dir = join(DRIVE_DIR, CAT_DIR.commercial, brandDir, `${w.year}_${name}`);
  } else if (w.category === 'personal') dir = join(DRIVE_DIR, CAT_DIR.personal, w.year, name);
  else dir = join(DRIVE_DIR, CAT_DIR.main, name);
  if (used.has(dir)) dir += `_${w.slug}`;
  used.add(dir);

  // 影片
  const videos = w.variants?.length ? w.variants.map((v) => v.file) : w.file ? [w.file] : [];
  for (const f of videos) add(join(SRC_VIDEOS, f), join(dir, basename(f)));
  if (w.image) add(join(SRC_VIDEOS, w.image), join(dir, '原始圖片', basename(w.image)));

  // 網站封面（.md 的 cover）與其他網站用圖
  const assetDir = join(ROOT, 'src/assets/works', w.slug);
  const coverRel = w.d.cover ? basename(String(w.d.cover)) : null;
  if (coverRel) add(join(assetDir, coverRel), join(dir, '封面.webp'));
  if (existsSync(assetDir)) addDir(assetDir, join(dir, '網站用圖'), (f) => f !== coverRel);

  // 未壓縮原圖
  if (IMAGE_DIRS[w.slug]) addDir(join(SRC_IMAGES, IMAGE_DIRS[w.slug]), join(dir, '原始圖片'));
}

// ── 首頁與關於我 ──
const home = join(DRIVE_DIR, '04_首頁與關於我');
add(join(ROOT, 'src/assets/profile/portrait.webp'), join(home, '個人照.webp'));
addDir(join(ROOT, 'public/hero'), join(home, '首頁背景輪播片段'));

// ── 執行 ──
const size = (p) => statSync(p).size;
const todo = plan.filter((p) => !(existsSync(p.to) && size(p.to) === size(p.from)));
const total = todo.reduce((a, p) => a + size(p.from), 0);
const gb = (n) => (n / 1024 ** 3).toFixed(2);
console.log(`共 ${plan.length} 個檔案，需複製 ${todo.length} 個，約 ${gb(total)} GB（已存在而跳過 ${plan.length - todo.length} 個）`);
if (missing.length) console.log(`找不到的來源 ${missing.length} 個：\n  ${missing.join('\n  ')}`);
try {
  const fs = statfsSync(DRIVE_DIR.slice(0, 3));
  console.log(`目的磁碟可用空間約 ${gb(fs.bavail * fs.bsize)} GB`);
} catch {}

if (DRY) {
  for (const p of plan) console.log(`${p.to.replace(DRIVE_DIR, '').replace(/\\/g, '/')}  ←  ${p.from.split(/[\\/]/).slice(-2).join('/')}`);
  process.exit(0);
}
let done = 0;
let bytes = 0;
for (const p of todo) {
  mkdirSync(dirname(p.to), { recursive: true });
  copyFileSync(p.from, p.to);
  done++;
  bytes += size(p.from);
  console.log(`[${done}/${todo.length}] ${gb(bytes)}/${gb(total)} GB  ${p.to.replace(DRIVE_DIR, '').replace(/\\/g, '/')}`);
}
console.log('完成');
