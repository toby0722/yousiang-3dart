// 「網站作品表單.xlsx」的欄位定義，make-form 與 import-form 共用。
export const CATEGORY_LABEL = {
  main: '主要',
  commercial: '3D商業作品',
  personal: '3D個人作品',
  mg: 'MG和剪輯',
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

/** 從各種 YouTube 網址取出 11 碼影片 ID；空字串回傳 ''；無法辨識回傳 null */
export function youtubeIdFromUrl(u) {
  const s = (u ?? '').trim();
  if (!s) return '';
  const m =
    s.match(/youtu\.be\/([\w-]{11})/) ||
    s.match(/[?&]v=([\w-]{11})/) ||
    s.match(/youtube\.com\/(?:shorts|embed|live)\/([\w-]{11})/) ||
    s.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}
