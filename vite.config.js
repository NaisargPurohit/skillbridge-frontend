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
              /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|@remix-run)[\\/]/.test(
                id
              )
            ) {
              return 'vendor-react';
            }
            if (id.includes('recharts') || id.includes('d3-') || id.includes('victory-vendor')) {
              return 'vendor-recharts';
            }
            if (id.includes('gsap') || id.includes('@gsap')) {
              return 'vendor-gsap';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-lucide';
            }
            if (id.includes('@tanstack')) {
              return 'vendor-query';
            }
            if (
              id.includes('clsx') ||
              id.includes('tailwind-merge') ||
              id.includes('zod') ||
              id.includes('react-hook-form') ||
              id.includes('@hookform')
            ) {
              return 'vendor-utils';
            }
            if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) {
              return 'vendor-motion';
            }
            return 'vendor-common';
          }
          if (id.includes('preload') || id.includes('vite/')) {
            return 'shared-helpers';
          }
          if (id.includes('src/components/ui/')) {
            return 'ui-primitives';
          }
          if (
            id.includes('src/config/') ||
            id.includes('src/lib/api/') ||
            id.includes('src/lib/utils/')
          ) {
            return 'shared-helpers';
          }
          if (id.includes('src/lib/gsap/')) {
            return 'vendor-gsap';
          }
          if (id.includes('src/features/chat/')) {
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
