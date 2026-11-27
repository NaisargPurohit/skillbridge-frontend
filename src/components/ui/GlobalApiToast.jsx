import React, { useEffect } from 'react';
import { useToast } from './Toast.jsx';
import { API_EVENTS } from '../../lib/api/client.js';
import { getErrorMessage } from '../../lib/api/errorMessages.js';
import { UpgradeDialog } from '../../features/premium/components/UpgradeDialog.jsx';

/**
 * GlobalApiToast listens to global API error events emitted
 * by the apiClient, rendering toasts and hosting the global UpgradeDialog.
 */
export function GlobalApiToast() {
  const toast = useToast();

  useEffect(() => {
    function handleApiError(event) {
      const err = event.detail;
      if (!err) return;

      // Do not duplicate toasts for unauthorized redirects
      if (err.code === 'UNAUTHORIZED' || (err.status === 401 && err.code !== 'INVALID_CREDENTIALS')) return;

      // Do not show global error toasts when requests fail in DEV because mocks are not running
      if (
        err.code === 'NETWORK_ERROR' &&
        import.meta.env?.DEV &&
        typeof window !== 'undefined' &&
        window.__MSW_ACTIVE__ !== true
      ) {
        return;
      }

      const { title, message } = getErrorMessage(err);
      toast.error(message, title);
    }

    window.addEventListener(API_EVENTS.API_ERROR, handleApiError);

    return () => {
      window.removeEventListener(API_EVENTS.API_ERROR, handleApiError);
    };
  }, [toast]);

  return <UpgradeDialog />;
}

export default GlobalApiToast;
