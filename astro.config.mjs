// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://demo-hamburgueseria.facundoechavarria.workers.dev',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
});
