// 印出網站順序（檢查用）：node scripts/show-order.mjs
import { works } from './works-manifest.mjs';
import { sortedWorks } from './site-order.mjs';

for (const w of sortedWorks(works)) console.log(w.category, '|', w.brand || '-', '|', w.year, '|', w.slug);
