import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import App from '../app/App.jsx';
import UiDevShowcase from '../pages/UiDevShowcase.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/dev/ui',
    element: (
      <ToastProvider>
        <UiDevShowcase />
      </ToastProvider>
    ),
  },
]);

export default router;
