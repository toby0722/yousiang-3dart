// 依網站的分類概念排序作品：主要 → 商業作品（依品牌）→ 個人作品（依年份）。
// make-form 與 export-assets 共用，確保表單、素材資料夾、網站三者順序一致。
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// 與 src/lib/works.ts 的 BRAND_ORDER 相同（要調整請兩邊一起改）
export const BRAND_ORDER = ['felifun', 'minus196', 'jimbeam', 'auchentoshan', 'kakubin', 'horoyoi'];
const CATS = ['main', 'commercial', 'personal'];
const brandRank = (t) => {
  const i = BRAND_ORDER.indexOf(String(t).toLowerCase());
  return i < 0 ? BRAND_ORDER.length : i;
};

export function readMd(slug) {
  const p = join(ROOT, 'src/content/works', `${slug}.md`);
  if (!existsSync(p)) return {};
  const m = readFileSync(p, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return m ? YAML.parse(m[1]) ?? {} : {};
}

/** 回傳加上 md 資料與分組資訊、已照網站順序排好的作品清單 */
export function sortedWorks(works) {
  const list = works.map((w) => {
    const d = readMd(w.slug);
    const category = d.category ?? w.category;
    const tags = d.tags ?? w.tags ?? [];
    return {
      ...w,
      d,
      category,
      year: String(d.year ?? w.year),
      tags,
      order: d.order ?? w.order ?? 100,
      brand: category === 'commercial' ? (tags[0] ?? '') : '',
    };
  });
  const newest = new Map();
  for (const w of list) if (w.category === 'commercial') newest.set(w.brand, Math.max(newest.get(w.brand) ?? 0, parseInt(w.year) || 0));
  return list.sort(
    (a, b) =>
      CATS.indexOf(a.category) - CATS.indexOf(b.category) ||
      (a.category === 'commercial'
        ? Number(a.brand === '') - Number(b.brand === '') ||
          brandRank(a.brand) - brandRank(b.brand) ||
          newest.get(b.brand) - newest.get(a.brand) ||
          a.brand.localeCompare(b.brand)
        : 0) ||
      (parseInt(b.year) || 0) - (parseInt(a.year) || 0) ||
      a.order - b.order ||
      a.slug.localeCompare(b.slug),
  );
}
