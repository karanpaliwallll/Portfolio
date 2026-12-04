// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

export default defineConfig({
  // Change this to your real domain once it's bought (Stage B).
  site: 'https://example.com',
  integrations: [mdx(), sitemap()],
  adapter: vercel(),
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed', wrap: true },
  },
  devToolbar: { enabled: false },
});
