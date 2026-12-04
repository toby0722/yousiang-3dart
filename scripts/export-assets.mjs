// 把網站用到的所有影片與圖片，依網站的分類概念整理（複製）到雲端硬碟「15.作品集網站」。
// 用法：npm run export:assets [-- --dry]      （--dry 只列計畫與總容量，不複製）
// 已存在且大小相同的檔案會跳過，所以可以重複執行、新增作品後再跑一次補檔。
// 作品改名後，會先把雲端硬碟上「舊名稱」的資料夾與影片搬到新名稱（不重新複製），再補缺的檔案。
// 原始檔不會被移動或修改。位置見 scripts/paths.mjs。
//
// 產生的結構：
//   00_Showreel/
//   01_主要作品/<作品標題>/
//   02_商業作品/<序號>_<品牌>/<年份>_<作品標題>/
//   03_個人作品/<年份>/<作品標題>/
//   04_首頁與關於我/（首頁背景輪播片段、個人照）
// 每個作品資料夾：影片（檔名＝作品標題）、封面.webp（網站封面）、網站用圖/（網站內頁的圖）、原始圖片/（未壓縮原圖）
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmdirSync, statSync, statfsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DRIVE_DIR } from './paths.mjs';
import { buildPlan, shortName } from './asset-plan.mjs';

const DRY = process.argv.includes('--dry');
const { plan, missing } = buildPlan();
const size = (p) => statSync(p).size;
const gb = (n) => (n / 1024 ** 3).toFixed(2);
const rel = (p) => p.replace(DRIVE_DIR, '').replace(/\\/g, '/');

// ── 舊名稱 → 新名稱（搬移，不重新複製）──
// 舊版有兩種命名：(1) 短標題＋原檔名 (2) 完整標題＋原檔名；用同樣的計畫順序一一對應
const oldPlans = [
  buildPlan({ name: shortName, renameVideos: false }).plan,
  buildPlan({ renameVideos: false }).plan,
];
const moves = [];
for (const old of oldPlans) {
  old.forEach((o, i) => {
    const n = plan[i];
    if (!n || o.to === n.to) return;
    if (existsSync(o.to) && !existsSync(n.to) && !moves.some((m) => m.from === o.to)) moves.push({ from: o.to, to: n.to });
  });
}
console.log(`需要搬移（改名）${moves.length} 個檔案`);
if (!DRY) {
  for (const m of moves) {
    mkdirSync(dirname(m.to), { recursive: true });
    renameSync(m.from, m.to);
  }
  // 清掉搬完後留下的空資料夾
  const prune = (dir) => {
    if (!existsSync(dir)) return;
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) prune(p);
    }
    if (dir !== DRIVE_DIR && readdirSync(dir).length === 0) rmdirSync(dir);
  };
  prune(DRIVE_DIR);
}

// ── 複製缺的檔案 ──
const todo = plan.filter((p) => {
  const moved = DRY && moves.some((m) => m.to === p.to);
  return !moved && !(existsSync(p.to) && size(p.to) === size(p.from));
});
const total = todo.reduce((a, p) => a + size(p.from), 0);
console.log(`共 ${plan.length} 個檔案，需複製 ${todo.length} 個，約 ${gb(total)} GB`);
if (missing.length) console.log(`找不到的來源 ${missing.length} 個：\n  ${missing.join('\n  ')}`);
try {
  const fs = statfsSync(DRIVE_DIR.slice(0, 3));
  console.log(`目的磁碟可用空間約 ${gb(fs.bavail * fs.bsize)} GB`);
} catch {}

if (DRY) {
  for (const m of moves) console.log(`搬移 ${rel(m.from)}\n   → ${rel(m.to)}`);
  for (const p of todo) console.log(`複製 ${rel(p.to)}  ←  ${p.from.split(/[\\/]/).slice(-2).join('/')}`);
  process.exit(0);
}
let done = 0;
let bytes = 0;
for (const p of todo) {
  mkdirSync(dirname(p.to), { recursive: true });
  copyFileSync(p.from, p.to);
  done++;
  bytes += size(p.from);
  console.log(`[${done}/${todo.length}] ${gb(bytes)}/${gb(total)} GB  ${rel(p.to)}`);
}
console.log('完成');
