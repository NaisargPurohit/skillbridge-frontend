import React, { useEffect } from 'react';
import { useToast } from './Toast.jsx';
import { API_EVENTS } from '../../lib/api/client.js';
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
      if (err.code === 'UNAUTHORIZED') return;

      // Do not show global error toasts when requests fail in DEV because mocks are not running
      if (
        err.code === 'NETWORK_ERROR' &&
        import.meta.env?.DEV &&
        typeof window !== 'undefined' &&
        window.__MSW_ACTIVE__ !== true
      ) {
        return;
      }

      let title = 'Notice';
      let message = err.message || 'An unexpected error occurred.';

      switch (err.code) {
        case 'INSUFFICIENT_COINS':
          title = 'Insufficient SkillCoins';
          message =
            err.message ||
            'You do not have enough SkillCoins to perform this action. Complete micro-tasks to earn more!';
          break;
        case 'RATE_LIMITED':
          title = 'Please slow down';
          message =
            err.message ||
            'You have made too many requests recently. Please wait a minute and try again.';
          break;
        case 'AI_UNAVAILABLE':
          title = 'AI Fallback Active';
          message =
            err.message ||
            'AI matching is temporarily unavailable. Standard filtering has been applied.';
          break;
        case 'TASK_ALREADY_ASSIGNED':
          title = 'Task Already Assigned';
          message =
            err.message ||
            'Another student was already assigned this task. Explore other active opportunities!';
          break;
        case 'AI_QUOTA':
        case 'AI_QUOTA_EXCEEDED':
          title = 'AI Quota Exceeded';
          message =
            err.message ||
            'You have reached your daily AI usage limit. Upgrade to Premium for higher quota.';
          break;
        case 'ALREADY_APPLIED':
          title = 'Already Applied';
          message =
            err.message ||
            'You have already submitted an application for this task.';
          break;
        case 'ILLEGAL_TRANSITION':
          title = 'Invalid Action';
          message = err.message || 'This task cannot transition into the requested state.';
          break;
        case 'VALIDATION_ERROR':
          title = 'Validation Notice';
          message = err.message || 'Please review your input fields.';
          break;
        case 'FORBIDDEN':
          title = 'Access Denied';
          message = err.message || 'You do not have permission to access this resource.';
          break;
        case 'NETWORK_ERROR':
          title = 'Connection Lost';
          message = 'Unable to connect to the server. Please check your network connection.';
          break;
        default:
          title = 'Action Failed';
          message = err.message || 'Something went wrong. Please try again.';
      }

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
