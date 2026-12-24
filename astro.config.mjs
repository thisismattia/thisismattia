import { defineConfig } from 'astro/config';
import lightTheme from './light-theme.mjs';

export default defineConfig({
  site: 'https://thisismattia.com',
  build: { inlineStylesheets: 'never' },
  vite: { plugins: [lightTheme()] },
});
