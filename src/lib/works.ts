import { getCollection } from 'astro:content';

/** 取得所有已發布的作品，依 order 由小到大排序 */
export async function getWorks() {
  const all = await getCollection('works', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** 目前作品之後的 n 件（到尾端會繞回開頭），給「Next Projects」用 */
export function nextWorks<T extends { id: string }>(all: T[], currentId: string, n = 3): T[] {
  const i = all.findIndex((w) => w.id === currentId);
  const others = all.filter((w) => w.id !== currentId);
  if (i < 0) return others.slice(0, n);
  return [...all.slice(i + 1), ...all.slice(0, i)].slice(0, n);
}
