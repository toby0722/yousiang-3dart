// 把原始大圖壓成網站用的 webp，輸出到 src/assets。
// 用法：node scripts/optimize-images.mjs "<原始資料夾>"
// 例：  node scripts/optimize-images.mjs "C:/Users/USER/Desktop/Claude/作品及資料"
// 原圖不會進 git；要新增作品，在下面 JOBS 加一筆再執行即可。
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';

const srcRoot = process.argv[2];
if (!srcRoot) {
  console.error('請提供原始資料夾路徑');
  process.exit(1);
}

const WORK_MAX_WIDTH = 2400;
const QUALITY = 80;

// [原檔相對路徑, 輸出相對於 src/assets 的路徑]
const JOBS = [
  ['作品集圖檔/Core/Test01.png', 'works/core/01.webp'],
  ['作品集圖檔/Core/Test02.png', 'works/core/02.webp'],
  ...[0, 1, 2, 3, 4].map((i) => [
    `作品集圖檔/Expo/世博中文v.14_0000${i}.png`,
    `works/our-expo/0${i + 1}.webp`,
  ]),
  ...[1, 2, 3, 4, 5, 6].map((i) => [
    `作品集圖檔/PTSD/0${i}.jpeg`,
    `works/ptsd/0${i}.webp`,
  ]),
  ...[1, 2, 3, 4, 5, 6].map((i) => [
    `作品集圖檔/Unreal/0${i}.png`,
    `works/mid-night/0${i}.webp`,
  ]),
  ['作品集圖檔/Unreal/HighresScreenshot00002.png', 'works/mid-night/07.webp'],
  ['作品集圖檔/破壞劍/01.png', 'works/buster-sword/01.webp'],
];

const outRoot = new URL('../src/assets/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

for (const [from, to] of JOBS) {
  const out = join(outRoot, to);
  await mkdir(dirname(out), { recursive: true });
  const info = await sharp(join(srcRoot, from), { limitInputPixels: false })
    .resize({ width: WORK_MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(out);
  console.log(`${to}  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
}

// 個人照：裁成 4:5 直式
const portrait = join(outRoot, 'profile/portrait.webp');
await mkdir(dirname(portrait), { recursive: true });
const p = await sharp(join(srcRoot, '履歷照片.png'), { limitInputPixels: false })
  .resize({ width: 1200, height: 1500, fit: 'cover', position: 'attention' })
  .webp({ quality: 82 })
  .toFile(portrait);
console.log(`profile/portrait.webp  ${p.width}x${p.height}  ${Math.round(p.size / 1024)}KB`);
