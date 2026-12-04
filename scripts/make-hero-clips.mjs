// 從原片剪出首頁背景輪播用的短片段 → public/hero/hero-N.mp4（靜音、720p、幾 MB 以內）＋ hero-1.jpg（第一支的封面）。
// 會自動偵測並切掉黑邊（letterbox）。要換片段：改下面的 CLIPS 再重跑。
// 用法：node scripts/make-hero-clips.mjs "<作品影片及圖片 資料夾>"   （需要 ffmpeg，可用環境變數 FFMPEG 指定）
import { spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = process.argv[2];
if (!SRC) {
  console.error('用法: node scripts/make-hero-clips.mjs "<作品影片及圖片 資料夾>"');
  process.exit(1);
}
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public/hero');
mkdirSync(OUT, { recursive: true });

const DUR = 4; // 每段秒數
// file = 相對於原始資料夾；start = 起點（秒）
const CLIPS = [
  { file: '主要/PTSD_Final.mp4', start: 21 }, // PTSD 城堡
  { file: '主要/Core_Final_4K_0418_v.2.mp4', start: 321 }, // Core 原野
  { file: 'Showreel/Showreel_2024.mp4', start: 15.7 }, // 紅色機器人走廊
  { file: 'Showreel/Showreel_2024.mp4', start: 54.8, dur: 3.2 }, // 拉麵
  { file: '主要/Core_Final_4K_0418_v.2.mp4', start: 152 }, // Core 藍色機器人操作台
  { file: '主要/Core_Final_4K_0418_v.2.mp4', start: 304 }, // Core 橘色背景的機器人
  { file: '主要/Core_Final_4K_0418_v.2.mp4', start: 253 }, // Core 機器人與火焰
];

function run(args) {
  return spawnSync(FFMPEG, ['-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
}

CLIPS.forEach((c, i) => {
  const input = join(SRC, c.file);
  // 1) 偵測黑邊：取片段中間 2 秒，取最後一個 crop 建議值
  const det = run(['-ss', String(c.start + 1), '-t', '2', '-i', input, '-vf', 'cropdetect=limit=24:round=2:reset=0', '-an', '-f', 'null', '-']);
  const crops = [...(det.stderr ?? '').matchAll(/crop=(\d+:\d+:\d+:\d+)/g)].map((m) => m[1]);
  const crop = crops.at(-1);
  // 2) 切邊 → 高度 720 → 寬度最多 1280（超過的左右置中裁掉）→ 輸出
  const vf = [crop ? `crop=${crop}` : null, 'scale=-2:720', "crop='min(iw,1280)':720", 'format=yuv420p'].filter(Boolean).join(',');
  const out = join(OUT, `hero-${i + 1}.mp4`);
  const r = run([
    '-y', '-ss', String(c.start), '-t', String(c.dur ?? DUR), '-i', input, '-vf', vf, '-an',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-movflags', '+faststart', out,
  ]);
  if (r.status !== 0) {
    console.error(`✗ ${c.file} @${c.start}s 失敗\n${r.stderr?.slice(-400)}`);
    process.exit(1);
  }
  console.log(`hero-${i + 1}.mp4  ${(statSync(out).size / 1e6).toFixed(2)} MB  crop=${crop ?? '無'}  ← ${c.file} @${c.start}s`);
  if (i === 0) {
    run(['-y', '-ss', '1', '-i', out, '-frames:v', '1', '-q:v', '4', join(OUT, 'hero-1.jpg')]);
  }
});
