import { getCollection, type CollectionEntry } from 'astro:content';
import videoMeta from '../data/video-meta.json';
import youtubeIds from '../data/youtube-ids.json';

/**
 * 作品的影片：優先用 .md 裡的 video 欄位，沒有就查 src/data/youtube-ids.json（YouTube 不公開連結的影片 ID）。
 * 都沒有就回傳 undefined（頁面只顯示封面圖）。
 */
export function getVideo(work: { id: string; data: { video?: { provider: 'local' | 'youtube' | 'vimeo' | 'instagram'; id: string } } }) {
  if (work.data.video) return work.data.video;
  return parseVideoRef(getYoutubeId(work.id));
}

/**
 * youtube-ids.json 的值：純 11 碼 = YouTube；「vimeo:數字」= Vimeo。
 * 空字串回傳 undefined。
 */
export function parseVideoRef(ref: string) {
  if (!ref) return undefined;
  // instagram:reel/代碼（或 p/代碼）
  if (ref.startsWith('instagram:')) return { provider: 'instagram' as const, id: ref.slice(10) };
  if (ref.startsWith('vimeo:')) return { provider: 'vimeo' as const, id: ref.slice(6) };
  return { provider: 'youtube' as const, id: ref };
}

/**
 * 作品的所有影片（已填 YouTube 網址的才會出現）。
 * 多影片作品（.md 的 videos 欄位）每支一個 { key, label }；單影片作品只有一筆，label 為空字串。
 * key 用來查影片比例（video-meta.json）。
 */
export function getVideos(work: {
  id: string;
  data: { video?: { provider: 'local' | 'youtube' | 'vimeo' | 'instagram'; id: string }; videos: { key: string; label: string }[] };
}) {
  if (work.data.videos.length > 0) {
    return work.data.videos.flatMap((v) => {
      const ref = parseVideoRef(getYoutubeId(v.key));
      return ref ? [{ ...ref, label: v.label, key: v.key }] : [];
    });
  }
  const single = getVideo(work);
  return single ? [{ ...single, label: '', key: work.id }] : [];
}

export function getYoutubeId(slug: string) {
  return (youtubeIds as Record<string, string>)[slug] ?? '';
}

/** 分類的優先順序：主要 > 商業作品 > 個人作品 */
export const CATEGORY_ORDER = ['main', 'commercial', 'personal'] as const;
export type Category = (typeof CATEGORY_ORDER)[number];

export type Work = CollectionEntry<'works'>;

/**
 * 取得所有已發布的作品。排序：分類優先順序 → 年份由新到舊 → order 由小到大 → 檔名。
 */
export async function getWorks() {
  const all = await getCollection('works', ({ data }) => !data.draft);
  return all.sort(
    (a, b) =>
      CATEGORY_ORDER.indexOf(a.data.category) - CATEGORY_ORDER.indexOf(b.data.category) ||
      (parseInt(b.data.year) || 0) - (parseInt(a.data.year) || 0) ||
      a.data.order - b.data.order ||
      a.id.localeCompare(b.id),
  );
}

/**
 * 各分類的「細分方式」，決定列表怎麼分區、第二排篩選按鈕放什麼：
 *   none = 不細分（主要作品）　brand = 品牌標籤（商業作品）　year = 年份（個人作品）
 */
export const SUBDIVIDE: Record<Category, 'none' | 'brand' | 'year'> = {
  main: 'none',
  commercial: 'brand',
  personal: 'year',
};

/** 品牌標籤的顯示順序（不分大小寫）。沒列在這裡的品牌排在後面，依最新年份；沒有標籤的「其他」永遠最後。 */
export const BRAND_ORDER = ['felifun', 'minus196', 'jimbeam', 'auchentoshan', 'kakubin', 'horoyoi'];
const brandRank = (tag: string) => {
  const i = BRAND_ORDER.indexOf(tag.toLowerCase());
  return i < 0 ? BRAND_ORDER.length : i;
};

/**
 * 依「分類 → 細分」分組，給作品列表頁用。每個分區 key 為空字串 = 不顯示標題。
 *   brand：品牌標籤 = tags 的第一個，沒有的歸在最後的「其他」（key 為 '__none'）；分區依最新年份由新到舊。
 *   year ：年份由新到舊。
 * 分區內沿用 getWorks 的排序（年份新到舊 → order）。
 */
export async function getWorksGrouped() {
  const works = await getWorks();
  return CATEGORY_ORDER.map((category) => {
    const inCat = works.filter((w) => w.data.category === category);
    const mode = SUBDIVIDE[category];
    const map = new Map<string, Work[]>();
    for (const w of inCat) {
      const key = mode === 'none' ? '' : mode === 'year' ? w.data.year : (w.data.tags[0] ?? '__none');
      map.set(key, [...(map.get(key) ?? []), w]);
    }
    const sections = [...map.entries()]
      .map(([key, list]) => ({ key, works: list, newest: Math.max(...list.map((w) => parseInt(w.data.year) || 0)) }))
      .sort(
        (a, b) =>
          Number(a.key === '__none') - Number(b.key === '__none') ||
          (mode === 'brand' ? brandRank(a.key) - brandRank(b.key) : 0) ||
          b.newest - a.newest,
      );
    return { category, mode, sections, count: inCat.length };
  }).filter((g) => g.count > 0);
}

/** 目前作品之後的 n 件（到尾端會繞回開頭），給「Next Projects」用 */
export function nextWorks<T extends { id: string }>(all: T[], currentId: string, n = 3): T[] {
  const i = all.findIndex((w) => w.id === currentId);
  if (i < 0) return all.slice(0, n);
  return [...all.slice(i + 1), ...all.slice(0, i)].slice(0, n);
}

/** 影片比例資訊（由 scripts/build-works.mjs 產生），沒有資料就當 16:9 */
export function getVideoMeta(slug: string) {
  const m = (videoMeta as Record<string, { aspect: string; ratio: number; dur: number; mb: number }>)[slug];
  return m ?? { aspect: '16 / 9', ratio: 16 / 9, dur: 0, mb: 0 };
}

/** 所有出現過至少 minCount 次的 hashtag（不分大小寫去重，保留第一次出現的寫法） */
export function collectTags(works: Work[], minCount = 2) {
  const map = new Map<string, { label: string; count: number }>();
  for (const w of works) {
    for (const tag of w.data.tags) {
      const k = tag.toLowerCase();
      const cur = map.get(k);
      map.set(k, { label: cur?.label ?? tag, count: (cur?.count ?? 0) + 1 });
    }
  }
  return [...map.values()].filter((t) => t.count >= minCount).sort((a, b) => b.count - a.count);
}
