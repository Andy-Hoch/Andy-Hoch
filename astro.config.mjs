import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://andy-hoch.me',
  // The German start page used to live here.
  redirects: { '/de': '/' },
  integrations: [sitemap()],
});
