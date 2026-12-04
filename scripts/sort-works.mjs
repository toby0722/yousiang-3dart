// 依「品牌」整理作品：
//   1. 標題開頭是品牌名（例如「JimBeam活動回顧｜…」）→ 自動把品牌 Tag 放在 tags 的第一個。
//   2. 在每個「分類 + 年份」裡重新編 order：同品牌排在一起；標題含「動畫」的排前面。
//      （含「動畫」作品的品牌群組排在最前面，群組內「動畫」作品也在前；其餘維持 works-manifest.mjs 的原順序。）
// 用法：node scripts/sort-works.mjs [--dry]
// 新增品牌：在下面 BRANDS 加一筆即可。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { works } from './works-manifest.mjs';

const DRY = process.argv.includes('--dry');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'src/content/works');

// tag = 顯示的品牌 Tag；match = 比對標題開頭；aliases = 舊的同義 Tag（會被品牌 Tag 取代）
const BRANDS = [
  { tag: 'Minus196', match: /^Minus196/i, aliases: ['196', '-196'] },
  { tag: 'JimBeam', match: /^Jim\s?Beam/i, aliases: ['金賓', 'Jim Beam'] },
  { tag: 'Auchentoshan', match: /^Auchentoshan/i, aliases: ['歐肯'] },
  { tag: 'Felifun', match: /^Felifun/i, aliases: [] },
  { tag: 'Kakubin', match: /^Kakubin/i, aliases: ['角瓶'] },
  { tag: 'Horoyoi', match: /^Horoyoi/i, aliases: ['聯名餐點'] },
  { tag: '碩方科技', match: /^碩方科技/, aliases: [] },
];
const ANIM = '動畫';

const baseIndex = new Map(works.map((w, i) => [w.slug, i]));
const items = [];
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.md'))) {
  const slug = f.replace(/\.md$/, '');
  const raw = readFileSync(join(DIR, f), 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) continue;
  const doc = YAML.parse(m[1]) ?? {};
  const title = doc.title?.zh ?? '';
  const brand = BRANDS.find((b) => b.match.test(title));
  let tags = (doc.tags ?? []).map(String);
  if (brand) {
    const drop = new Set([brand.tag, ...brand.aliases].map((x) => x.toLowerCase()));
    tags = [brand.tag, ...tags.filter((t) => !drop.has(t.toLowerCase()))];
  }
  items.push({
    slug, file: join(DIR, f), rest: m[2], doc, tags,
    group: brand ? brand.tag : `__${slug}`,
    anim: title.includes(ANIM) ? 0 : 1,
    base: baseIndex.get(slug) ?? 9999,
  });
}

// 每個「分類 + 年份」分開排
const buckets = new Map();
for (const it of items) {
  const k = `${it.doc.category}|${it.doc.year}`;
  (buckets.get(k) ?? buckets.set(k, []).get(k)).push(it);
}

let changed = 0;
for (const list of buckets.values()) {
  const groups = new Map();
  for (const it of list) (groups.get(it.group) ?? groups.set(it.group, []).get(it.group)).push(it);
  const ordered = [...groups.values()]
    .map((g) => ({ g, rank: Math.min(...g.map((x) => x.anim)), first: Math.min(...g.map((x) => x.base)) }))
    .sort((a, b) => a.rank - b.rank || a.first - b.first)
    .flatMap(({ g }) => g.sort((a, b) => a.anim - b.anim || a.base - b.base));
  ordered.forEach((it, i) => {
    const order = i + 1;
    const next = { ...it.doc, tags: it.tags, order };
    if (it.tags.length === 0) delete next.tags;
    if (JSON.stringify(next) === JSON.stringify(it.doc)) return;
    changed++;
    if (DRY) console.log(`  ${it.doc.category} ${it.doc.year} #${order} ${it.slug} [${it.tags.join(', ')}]`);
    else writeFileSync(it.file, `---\n${YAML.stringify(next, { lineWidth: 0 })}---\n${it.rest}`);
  });
}
console.log(`${DRY ? '[試跑，未寫入] ' : ''}更新 ${changed} 個作品檔。`);
