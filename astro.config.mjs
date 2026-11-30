import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://instantcurtaincleaning.com.au',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
