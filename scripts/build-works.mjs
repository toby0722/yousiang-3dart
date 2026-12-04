// 依 scripts/works-manifest.mjs 準備網站用的作品資料。原始影片只會被「讀取」，絕不會被修改。
//   1. 讀取每支影片的比例與長度 → src/data/video-meta.json（網站用它決定直式/橫式播放器）
//   2. 直接從原檔擷取封面 → src/assets/works/<slug>/cover.webp（Showreel 存到 src/assets/showreel/）
//   3. 為還沒有的作品建立 src/content/works/<slug>.md（已存在的不會覆蓋）
//   選用 --encode：另外壓縮出網頁版影片到 public/videos/（只有想「自己託管影片」時才需要，預設用 YouTube）
//
// 用法（需要 ffmpeg；可用環境變數 FFMPEG 指定路徑）：
//   node scripts/build-works.mjs "<作品影片及圖片 資料夾>" [--encode] [--force] [slug ...]
// 封面已存在就跳過；要重新擷取請加 --force。

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { showreels, works } from './works-manifest.mjs';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const args = process.argv.slice(2);
const SRC = args.find((a) => !a.startsWith('--'));
const ENCODE = args.includes('--encode');
const FORCE = args.includes('--force');
const only = new Set(args.filter((a) => !a.startsWith('--')).slice(1));
if (!SRC) {
  console.error('用法: node scripts/build-works.mjs "<原始資料夾>" [--encode] [--force] [slug ...]');
  process.exit(1);
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEO_DIR = join(ROOT, 'public/videos');
const META_FILE = join(ROOT, 'src/data/video-meta.json');
const CONCURRENCY = 2;

const meta = existsSync(META_FILE) ? JSON.parse(readFileSync(META_FILE, 'utf8')) : {};
const log = (...a) => console.log(new Date().toLocaleTimeString('zh-TW', { hour12: false }), ...a);

function probe(file) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const t = r.stderr || '';
  const d = t.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const v = t.match(/Video: .*?, (\d{2,5})x(\d{2,5})/);
  if (!d || !v) throw new Error('無法讀取影片資訊');
  return { dur: +d[1] * 3600 + +d[2] * 60 + parseFloat(d[3]), w: +v[1], h: +v[2] };
}

function run(a) {
  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, a, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (c) => (err += c));
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(err.slice(-400)))));
  });
}

async function encode(item, src, info) {
  mkdirSync(VIDEO_DIR, { recursive: true });
  const out = join(VIDEO_DIR, `${item.slug}.mp4`);
  if (existsSync(out)) return;
  const portrait = info.h > info.w;
  const maxW = portrait ? 720 : info.w === info.h ? 1080 : 1920;
  const vk = Math.max(500, Math.min(3000, Math.floor((75 * 8000) / info.dur) - 96)); // 單檔 < 75MB
  await run([
    '-y', '-hide_banner', '-loglevel', 'error', '-i', src,
    '-map', '0:v:0', '-map', '0:a:0?',
    '-vf', `scale='min(${maxW},iw)':-2:flags=lanczos,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '24',
    '-maxrate', `${vk}k`, '-bufsize', `${vk * 2}k`,
    '-profile:v', 'high', '-movflags', '+faststart',
    '-c:a', 'aac', '-b:a', '96k', '-ac', '2', out,
  ]);
  meta[item.slug].mb = +(statSync(out).size / 1e6).toFixed(1);
}

async function poster(item, src, dur, dir) {
  const dest = join(dir, item.coverName ?? 'cover.webp');
  if (existsSync(dest) && !FORCE) return;
  const png = join(tmpdir(), `${item.slug}-poster.png`);
  const t = Math.max(0.3, Math.min(dur * 0.3, dur - 0.2));
  await run(['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(t), '-i', src, '-frames:v', '1', png]);
  mkdirSync(dir, { recursive: true });
  await sharp(png).resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(dest);
}

const yaml = (v) => JSON.stringify(v); // JSON 是合法的 YAML flow 寫法，且不用處理跳脫

function writeMd(item) {
  const file = join(ROOT, 'src/content/works', `${item.slug}.md`);
  if (existsSync(file)) return;
  const lines = ['---', `title: ${yaml(item.title)}`, `category: ${item.category}`, `year: ${yaml(item.year)}`];
  if (item.tags?.length) lines.push(`tags: ${yaml(item.tags)}`);
  if (item.variants?.length) {
    lines.push('videos:', ...item.variants.map((v) => `  - ${yaml({ key: v.key, label: v.label })}`));
  }
  if (item.cover !== false) lines.push(`cover: ../../assets/works/${item.slug}/cover.webp`);
  lines.push(`order: ${item.order ?? 100}`);
  if (item.category === 'main') lines.push('featured: true');
  lines.push('---', '');
  writeFileSync(file, lines.join('\n'));
}

const jobs = [
  ...works.map((w) => ({ ...w, kind: 'work' })),
  ...showreels.map((s) => ({ ...s, kind: 'showreel' })),
].filter((j) => j.file && (only.size === 0 || only.has(j.slug))); // file 為 null = 只有線上連結的作品，跳過

let done = 0;
const failed = [];
const queue = [...jobs];

async function worker() {
  while (queue.length) {
    const item = queue.shift();
    try {
      const src = join(SRC, item.file);
      const info = probe(src);
      meta[item.slug] = {
        ...meta[item.slug],
        aspect: `${info.w} / ${info.h}`,
        ratio: +(info.w / info.h).toFixed(4),
        dur: +info.dur.toFixed(1),
      };
      // 多版本作品：每個版本也記錄影片比例（key = 版本鍵）
      for (const v of item.variants ?? []) {
        const vi = probe(join(SRC, v.file));
        meta[v.key] = { aspect: `${vi.w} / ${vi.h}`, ratio: +(vi.w / vi.h).toFixed(4), dur: +vi.dur.toFixed(1) };
      }
      if (ENCODE) await encode(item, src, info);
      if (item.kind === 'showreel') {
        await poster({ ...item, coverName: `${item.slug}.webp` }, src, info.dur, join(ROOT, 'src/assets/showreel'));
      } else {
        if (item.cover !== false) await poster(item, src, info.dur, join(ROOT, 'src/assets/works', item.slug));
        writeMd(item);
      }
      done++;
      log(`✔ ${item.slug}  (${done}/${jobs.length})`);
    } catch (e) {
      failed.push(item.slug);
      log(`✘ ${item.slug}: ${e.message}`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
writeFileSync(META_FILE, JSON.stringify(meta, null, 2));
log(`完成 ${done}/${jobs.length}${failed.length ? `；失敗：${failed.join(', ')}` : ''}`);
process.exit(failed.length ? 1 : 0);
