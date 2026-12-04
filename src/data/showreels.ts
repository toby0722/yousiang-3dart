import type { Bi } from '../i18n/ui';

// Showreel 影片清單。拿到影片後，在陣列裡新增一筆即可：
//   { title: { zh: '2024 Showreel', en: '2024 Showreel' }, provider: 'youtube', id: '影片ID' }
// YouTube ID = 網址 watch?v= 後面那段；Vimeo ID = vimeo.com/ 後面的數字。
export const showreels: { title: Bi; provider: 'youtube' | 'vimeo'; id: string }[] = [];
