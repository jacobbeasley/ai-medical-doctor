import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

const buildId =
  process.env.GITHUB_SHA?.slice(0, 8) ||
  new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);

export default defineConfig({
  base: './',
  plugins: [svelte()],
  define: {
    __BUILD_ID__: JSON.stringify(buildId),
    __APP_VERSION__: JSON.stringify('1.0.0')
  },
  worker: {
    format: 'es'
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@mlc-ai/web-llm')) {
            return 'webllm-runtime';
          }
          if (id.includes('pdfjs-dist')) {
            return 'pdfjs-runtime';
          }
          return undefined;
        }
      }
    }
  }
});
