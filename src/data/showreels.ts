import type { ImageMetadata } from 'astro';
import type { Bi } from '../i18n/ui';
import { getYoutubeId, parseVideoRef } from '../lib/works';
import poster3d2025 from '../assets/showreel/showreel-3d-2025.webp';
import poster2024 from '../assets/showreel/showreel-2024.webp';

// Showreel 清單。YouTube 影片 ID 統一填在 src/data/youtube-ids.json（鍵 = slug）；
// 還沒填 ID 的會顯示封面與「即將上線」。
export type Showreel = {
  slug: string;
  title: Bi;
  /** 影片來源與 ID，undefined = 尚未上傳 */
  video?: { provider: 'youtube' | 'vimeo' | 'instagram'; id: string };
  poster: ImageMetadata;
};

export const showreels: Showreel[] = [
  { slug: 'showreel-3d-2025', title: { zh: 'Showreel 2025', en: 'Felifun_2025showreel_3Dreview' }, poster: poster3d2025 },
  { slug: 'showreel-2024', title: { zh: 'Showreel 2024', en: 'Showreel 2024' }, poster: poster2024 },
].map((s) => ({ ...s, video: parseVideoRef(getYoutubeId(s.slug)) }));
