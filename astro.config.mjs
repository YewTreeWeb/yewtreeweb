// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://yewtreeweb.co.uk',
  prefetch: true,
  vite: {
    css: {
      preprocessorOptions: {
        scss: { quietDeps: true },
      },
    },
  },
});
