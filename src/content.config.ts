import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 雙語欄位：{ zh, en }
const bi = z.object({ zh: z.string(), en: z.string() });

const works = defineCollection({
  loader: glob({ base: './src/content/works', pattern: '*.md' }),
  schema: ({ image }) =>
    z.object({
      title: bi,
      category: z.enum(['main', 'commercial', 'personal', 'mg']),
      year: z.string(),
      // 品牌或系列的 hashtag（不用加 #），同標籤的作品可在作品頁一鍵篩選
      tags: z.array(z.string()).default([]),
      // 以下欄位都可以先留空，之後再補內文
      subtitle: bi.optional(),
      software: z.array(z.string()).default([]),
      role: bi.optional(),
      credits: bi.optional(),
      description: bi.optional(), // 段落之間空一行
      // 影片：local = public/videos/ 底下的檔名；youtube / vimeo = 影片 ID
      video: z.object({ provider: z.enum(['local', 'youtube', 'vimeo']), id: z.string() }).optional(),
      cover: image().optional(),
      gallery: z.array(image()).default([]),
      order: z.number().default(100), // 同一年內，越小越前面
      featured: z.boolean().default(false), // 是否顯示在首頁
      draft: z.boolean().default(false), // true = 不發布
    }),
});

export const collections = { works };
