// 素材整理計畫：每個「來源檔 → 雲端硬碟目標路徑」。export-assets 用它複製，也能用不同命名規則產生舊計畫來搬移。
import { existsSync, readdirSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { works, showreels } from './works-manifest.mjs';
import { DRIVE_DIR, SRC_IMAGES, SRC_VIDEOS } from './paths.mjs';
import { ROOT, sortedWorks } from './site-order.mjs';

const CAT_DIR = { main: '01_主要作品', commercial: '02_商業作品', personal: '03_個人作品' };
// 作品代號 → 作品集圖檔底下存放原圖的資料夾
const IMAGE_DIRS = { core: 'Core', ptsd: 'PTSD', 'our-expo': 'Expo' };

/** 網站標題原樣當名稱：只把檔案系統不允許的字元換成全形（emoji 保留） */
const FULL = { '\\': '＼', '/': '／', ':': '：', '*': '＊', '?': '？', '"': '”', '<': '＜', '>': '＞', '|': '｜' };
export const fullName = (s, max = 120) =>
  String(s)
    .replace(/[\\/:*?"<>|]/g, (c) => FULL[c])
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
    .replace(/[. ]+$/, '');

/** 舊命名：去掉 emoji、最多 36 字（只用在把舊資料夾搬到新名稱） */
export const shortName = (s, max = 36) =>
  String(s)
    .replace(/[\u{10000}-\u{10FFFF}☀-➿️]/gu, '')
    .replace(/[\\/:*?"<>|]/g, '｜')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .trim()
    .replace(/[. ]+$/, '');

/**
 * @param {{ name?: (s:string)=>string, renameVideos?: boolean }} opt
 *   name：資料夾命名函式；renameVideos：true 時影片檔也改成作品標題（變體加 _標籤）
 */
export function buildPlan({ name = fullName, renameVideos = true } = {}) {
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
    const base = renameVideos ? name(s.title.zh) + extname(s.file) : basename(s.file);
    add(join(SRC_VIDEOS, s.file), join(dir, base));
    add(join(ROOT, 'src/assets/showreel', `${s.slug}.webp`), join(dir, `${s.title.zh}_封面.webp`));
  }

  // ── 作品 ──
  const sorted = sortedWorks(works);
  const brands = [...new Set(sorted.filter((w) => w.category === 'commercial' && w.brand).map((w) => w.brand))];
  const used = new Set();
  for (const w of sorted) {
    const title = w.d.title?.zh ?? w.title.zh;
    const nm = name(title);
    let dir;
    if (w.category === 'commercial') {
      const bi = brands.indexOf(w.brand);
      const brandDir = w.brand ? `${String(bi + 1).padStart(2, '0')}_${name(w.brand)}` : '99_其他';
      dir = join(DRIVE_DIR, CAT_DIR.commercial, brandDir, `${w.year}_${nm}`);
    } else if (w.category === 'personal') dir = join(DRIVE_DIR, CAT_DIR.personal, w.year, nm);
    else dir = join(DRIVE_DIR, CAT_DIR.main, nm);
    if (used.has(dir)) dir += `_${w.slug}`;
    used.add(dir);

    // 影片
    const vids = w.variants?.length ? w.variants.map((v) => ({ f: v.file, label: v.label })) : w.file ? [{ f: w.file, label: '' }] : [];
    for (const v of vids) {
      const base = renameVideos ? `${nm}${v.label ? `_${v.label.replace(/[\\/:*?"<>|]/g, '-')}` : ''}${extname(v.f)}` : basename(v.f);
      add(join(SRC_VIDEOS, v.f), join(dir, base));
    }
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

  return { plan, missing };
}
