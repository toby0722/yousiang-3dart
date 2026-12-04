// @ts-check
import { defineConfig } from 'astro/config';

// 部署到 GitHub Pages 時由 workflow 注入：
//   SITE_URL=https://<帳號>.github.io   BASE_PATH=/<repo名稱>
// 本機開發不用設定。
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  base: process.env.BASE_PATH ?? '/',
  i18n: {
    locales: ['zh', 'en'],
    defaultLocale: 'zh',
    routing: { prefixDefaultLocale: false },
  },
});
