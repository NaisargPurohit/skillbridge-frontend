import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: true,
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (
              id.includes('react') ||
              id.includes('react-dom') ||
              id.includes('react-router-dom') ||
              id.includes('scheduler')
            ) {
              return 'vendor-react';
            }
            if (id.includes('recharts')) {
              return 'vendor-recharts';
            }
            if (id.includes('gsap')) {
              return 'vendor-gsap';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-lucide';
            }
            if (id.includes('@tanstack')) {
              return 'vendor-query';
            }
            if (id.includes('clsx') || id.includes('tailwind-merge') || id.includes('zod')) {
              return 'vendor-utils';
            }
            return 'vendor-common';
          }
          if (id.includes('src/features/chat')) {
            return 'feature-chat';
          }
          if (id.includes('src/components/story/scenes/')) {
            const match = id.match(/src\/components\/story\/scenes\/(\w+)\.jsx/);
            if (match) {
              return `scene-${match[1].toLowerCase()}`;
            }
          }
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    testTimeout: 35000,
    include: ['src/**/*.{test,spec}.{js,jsx}', 'scripts/**/*.{test,spec}.{js,mjs}'],
    coverage: {
      reporter: ['text', 'json', 'html'],
    },
  },
});
