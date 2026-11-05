import React, { useEffect, useState } from 'react';
import { useToast } from './Toast.jsx';
import { Dialog } from './Dialog.jsx';
import { Button } from './Button.jsx';
import { API_EVENTS } from '../../lib/api/client.js';
import { Sparkles, Check, ArrowRight } from 'lucide-react';

/**
 * GlobalApiToast listens to global API error and premium events emitted
 * by the apiClient, rendering toasts and the upgrade dialog.
 */
export function GlobalApiToast() {
  const toast = useToast();
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [premiumDetails, setPremiumDetails] = useState(null);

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

    function handlePremiumRequired(event) {
      setPremiumDetails(event.detail || null);
      setPremiumModalOpen(true);
    }

    window.addEventListener(API_EVENTS.API_ERROR, handleApiError);
    window.addEventListener(API_EVENTS.PREMIUM_REQUIRED, handlePremiumRequired);

    return () => {
      window.removeEventListener(API_EVENTS.API_ERROR, handleApiError);
      window.removeEventListener(API_EVENTS.PREMIUM_REQUIRED, handlePremiumRequired);
    };
  }, [toast]);

  const price = premiumDetails?.price || '9.99';
  const period = premiumDetails?.period || 'month';

  return (
    <>
      <Dialog
        isOpen={premiumModalOpen}
        onClose={() => setPremiumModalOpen(false)}
        title="Upgrade to SkillBridge Premium"
        description="Unlock priority task matching, advanced analytics, and enhanced Impact Passport credentials."
        size="md"
      >
        <div className="space-y-4">
          <div className="border-amber/30 bg-amber/10 rounded-card border p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber" />
              <h3 className="font-display font-semibold text-ink">Premium Membership</h3>
            </div>
            <p className="mt-1 text-sm text-surface-muted">
              Stand out with verifiable badges and 2x SkillCoin streak multipliers.
            </p>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-display text-3xl font-extrabold text-ink">${price}</span>
              <span className="text-sm font-medium text-surface-muted">/{period}</span>
            </div>
          </div>

          <ul className="space-y-2 text-sm text-surface-text">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
              <span>Priority matching on high-impact campus micro-tasks</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
              <span>Verifiable gold badge on your public Impact Passport</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
              <span>Extended analytics on profile views and skill endorsements</span>
            </li>
          </ul>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setPremiumModalOpen(false)}>
              Maybe Later
            </Button>
            <Button
              variant="amber"
              onClick={() => {
                setPremiumModalOpen(false);
                toast.success('You are now a SkillBridge Premium member!', 'Membership Activated');
              }}
            >
              <span>Upgrade Now</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

export default GlobalApiToast;
