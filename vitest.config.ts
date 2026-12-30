import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte({ hot: false })],
  define: {
    __BUILD_ID__: JSON.stringify('test-build'),
    __APP_VERSION__: JSON.stringify('1.0.0-test')
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['tests/**/*.test.ts']
  }
});
