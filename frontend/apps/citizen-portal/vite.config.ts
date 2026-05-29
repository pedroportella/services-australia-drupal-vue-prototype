import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern',
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@se/services': fileURLToPath(new URL('../../packages/services/src/index.ts', import.meta.url)),
      '@se/ui-assets': fileURLToPath(new URL('../../packages/ui-assets/src/index.ts', import.meta.url)),
      '@se/ui-library/theme': fileURLToPath(new URL('../../packages/ui-library/src/theme/styles.scss', import.meta.url)),
      '@se/ui-library': fileURLToPath(new URL('../../packages/ui-library/src/index.ts', import.meta.url)),
      '@se/utils': fileURLToPath(new URL('../../packages/utils/src/index.ts', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    exclude: [
      'node_modules',
      '**/node_modules/**',
      'dist',
      'src/tests/e2e/**'
    ],
    include: [
      'src/tests/unit/**/*.test.ts',
      '../../packages/*/src/**/*.test.ts'
    ]
  }
});
