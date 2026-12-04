import type { Lang } from './ui';

// BASE_URL 在部署到 GitHub Pages 子路徑時會是 /<repo>/，本機是 /
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** 產生帶語言與 base 的站內網址，例如 localePath('en', '/works/') → /en/works/ */
export function localePath(lang: Lang, path = '/') {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${lang === 'en' ? '/en' : ''}${p}`;
}

export function otherLang(lang: Lang): Lang {
  return lang === 'zh' ? 'en' : 'zh';
}

/** 把「段落之間空一行」的文字拆成段落陣列 */
export function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}
