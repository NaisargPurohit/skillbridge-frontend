import React from 'react';
import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes/index.jsx';
import './styles/globals.css';

/**
 * Initializes mock service worker if VITE_USE_MOCKS is enabled in development,
 * or if VITE_DEMO_MODE is enabled in production (standalone faculty demo).
 */
async function prepareApp() {
  const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';
  const useMocks =
    isDemoMode ||
    (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true');

  if (useMocks) {
    try {
      const { worker } = await import('./mocks/browser.js');
      await worker.start({
        onUnhandledRequest: 'bypass',
      });
      if (typeof window !== 'undefined') {
        window.__MSW_ACTIVE__ = true;
      }
      if (import.meta.env.DEV || isDemoMode) {
        console.info('[SkillBridge Mock] Mock Service Worker (MSW) active.');
      }
    } catch (err) {
      if (typeof window !== 'undefined') {
        window.__MSW_ACTIVE__ = false;
      }
      if (import.meta.env.DEV || isDemoMode) {
        console.warn(
          '[SkillBridge Mock] Failed to initialize Mock Service Worker. Ensure public/mockServiceWorker.js exists (run: npx msw init public/ --save):',
          err
        );
      }
    }
  } else {
    if (typeof window !== 'undefined') {
      window.__MSW_ACTIVE__ = false;
    }
    if (import.meta.env.DEV) {
      console.warn(
        '[SkillBridge Dev] Mock mode is disabled (VITE_USE_MOCKS is not "true" in .env). API requests will hit backend at: ' +
          (import.meta.env.VITE_API_URL || '/api')
      );
    }
  }
}

prepareApp().finally(() => {
  const rootElement = document.getElementById('root');
  if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <RouterProvider router={router} />
      </React.StrictMode>
    );
  }
});
