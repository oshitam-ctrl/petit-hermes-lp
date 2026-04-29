// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://petit-hermes-lp.pages.dev',
  trailingSlash: 'never',
  build: {
    format: 'directory',
  },
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
  integrations: [
    sitemap({
      filter: () => false,
    }),
  ],
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
