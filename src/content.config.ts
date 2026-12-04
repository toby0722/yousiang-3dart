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
      subtitle: bi,
      category: z.enum([
        'animation',
        'virtual-production',
        'commercial',
        '3d-model',
        '3d-scene',
        'video',
      ]),
      year: z.string(),
      software: z.array(z.string()),
      role: bi,
      credits: bi,
      description: bi, // 段落之間空一行
      // 影片：YouTube 影片 ID（網址 v= 後面那段）
      video: z.object({ provider: z.enum(['youtube', 'vimeo']), id: z.string() }).optional(),
      cover: image().optional(), // 沒有封面時，若有 YouTube 影片會自動用影片縮圖
      gallery: z.array(image()).default([]),
      order: z.number(), // 越小越前面
      featured: z.boolean().default(true), // 是否顯示在首頁
      draft: z.boolean().default(false), // true = 不發布
    }),
});

export const collections = { works };
