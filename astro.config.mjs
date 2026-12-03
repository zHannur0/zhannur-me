// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://example.com', // TODO: set your real domain (needed for sitemap)

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [mdx(), sitemap()]
});