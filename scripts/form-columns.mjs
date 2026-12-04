// 「網站作品表單.xlsx」的欄位定義，make-form 與 import-form 共用。
export const CATEGORY_LABEL = {
  main: '主要',
  commercial: '商業作品',
  personal: '個人作品',
};
export const SHOWREEL_LABEL = 'Showreel';

export const COLS = [
  { key: 'category', header: '分類', width: 14 },
  { key: 'year', header: '年份', width: 8 },
  { key: 'slug', header: '代號（請勿修改）', width: 24, locked: true },
  { key: 'file', header: '原始影片（參考，請勿修改）', width: 44, locked: true },
  { key: 'titleZh', header: '作品名稱（中）', width: 28 },
  { key: 'titleEn', header: '作品名稱（英）', width: 28 },
  { key: 'tags', header: 'Hashtag（逗號分隔，免加 #）', width: 24 },
  { key: 'youtube', header: 'YouTube 網址 ★', width: 44, key_col: true },
  { key: 'subtitleZh', header: '副標題（中）', width: 26 },
  { key: 'subtitleEn', header: '副標題（英）', width: 26 },
  { key: 'software', header: '使用軟體（逗號分隔）', width: 30 },
  { key: 'roleZh', header: '負責項目（中）', width: 28 },
  { key: 'roleEn', header: '負責項目（英）', width: 28 },
  { key: 'creditsZh', header: '客戶／類型（中）', width: 26 },
  { key: 'creditsEn', header: '客戶／類型（英）', width: 26 },
  { key: 'descZh', header: '說明（中）段落間空一行', width: 50 },
  { key: 'descEn', header: '說明（英）段落間空一行', width: 50 },
  { key: 'featured', header: '放首頁精選（是／否）', width: 14 },
  { key: 'draft', header: '不要上線（是／否）', width: 14 },
];

/**
 * 從 YouTube 或 Vimeo 網址取出影片參照，寫進 youtube-ids.json：
 *   YouTube → 11 碼 ID；Vimeo → "vimeo:數字"；空字串回傳 ''；無法辨識回傳 null
 */
export function youtubeIdFromUrl(u) {
  const s = (u ?? '').trim();
  if (!s) return '';
  // Instagram：貼文／Reels／IGTV → "instagram:reel/代碼"（網址後面的追蹤參數會被丟掉）
  const ig = s.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/);
  if (ig) return `instagram:${ig[1] === 'reels' ? 'reel' : ig[1]}/${ig[2]}`;
  const vm = s.match(/vimeo\.com\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d+)/);
  if (vm) return `vimeo:${vm[1]}`;
  const m =
    s.match(/youtu\.be\/([\w-]{11})/) ||
    s.match(/[?&]v=([\w-]{11})/) ||
    s.match(/youtube\.com\/(?:shorts|embed|live)\/([\w-]{11})/) ||
    s.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}

/** youtube-ids.json 的值 → 表單裡看得懂的網址 */
export function urlFromVideoRef(ref) {
  if (!ref) return '';
  if (ref.startsWith('instagram:')) return `https://www.instagram.com/${ref.slice(10)}/`;
  return ref.startsWith('vimeo:') ?`https://vimeo.com/${ref.slice(6)}` : `https://youtu.be/${ref}`;
}
