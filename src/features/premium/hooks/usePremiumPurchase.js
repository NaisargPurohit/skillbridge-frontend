import { useState, useCallback, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { premiumApi } from '../api/premiumApi.js';
import { queryKeys } from '../../../lib/api/query.js';
import { generateUuid } from '../utils/uuid.js';
import { useToast } from '../../../components/ui/Toast.jsx';

/**
 * Custom hook to orchestrate premium pass purchases.
 *
 * Rules:
 * - Uses an Idempotency-Key header (fresh UUID per attempt, reused on retry).
 * - On success, invalidates /api/me, wallet, and all premium queries so locks open
 *   and the coin chip reflects the deducted coins.
 */
export function usePremiumPurchase({ onSuccess: customOnSuccess } = {}) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [selectedPlanId, setSelectedPlanId] = useState('7_days');
  const [errorInfo, setErrorInfo] = useState(null);

  // Active idempotency key and synchronous in-flight guard for the current purchase attempt
  const currentKeyRef = useRef(null);
  const inFlightRef = useRef(false);

  // Function to ensure we have an idempotency key for this attempt
  const getOrCreateAttemptKey = useCallback(() => {
    if (!currentKeyRef.current) {
      currentKeyRef.current = generateUuid();
    }
    return currentKeyRef.current;
  }, []);

  // Function to reset attempt key (e.g. when switching plans or starting fresh)
  const resetAttemptKey = useCallback(() => {
    currentKeyRef.current = null;
  }, []);

  const purchaseMutation = useMutation({
    mutationFn: async (planIdToPurchase) => {
      const planId = planIdToPurchase || selectedPlanId;
      const key = getOrCreateAttemptKey();
      return premiumApi.purchasePass(planId, key);
    },
    onSuccess: (data) => {
      // Invalidate /api/me, wallet, and all premium queries
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.root });
      queryClient.invalidateQueries({ queryKey: ['premium'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.streak.root });

      toast.success(
        data?.message || 'Premium pass activated successfully! All premium features are unlocked.',
        'Welcome to Premium'
      );

      setErrorInfo(null);
      resetAttemptKey();
      inFlightRef.current = false;

      if (customOnSuccess) {
        customOnSuccess(data);
      }
    },
    onError: (err) => {
      inFlightRef.current = false;
      // Retain the currentKeyRef so clicking 'Retry' reuses the exact same Idempotency-Key
      setErrorInfo({
        code: err?.code || 'PURCHASE_FAILED',
        message: err?.message || 'Failed to complete premium pass purchase. Please try again.',
        details: err?.details,
      });
    },
  });

  const selectPlan = useCallback(
    (newPlanId) => {
      setSelectedPlanId(newPlanId);
      setErrorInfo(null);
      // Changing plan begins a new attempt
      resetAttemptKey();
    },
    [resetAttemptKey]
  );

  const purchase = useCallback(
    (overridePlanId) => {
      if (inFlightRef.current || purchaseMutation.isPending) return;
      inFlightRef.current = true;
      setErrorInfo(null);
      purchaseMutation.mutate(overridePlanId || selectedPlanId);
    },
    [purchaseMutation, selectedPlanId]
  );

  const retry = useCallback(() => {
    if (inFlightRef.current || purchaseMutation.isPending) return;
    inFlightRef.current = true;
    // Reuses the existing idempotency key in currentKeyRef
    setErrorInfo(null);
    purchaseMutation.mutate(selectedPlanId);
  }, [purchaseMutation, selectedPlanId]);

  return {
    selectedPlanId,
    selectPlan,
    purchase,
    retry,
    isPurchasing: purchaseMutation.isPending,
    isSuccess: purchaseMutation.isSuccess,
    error: errorInfo,
    activeIdempotencyKey: currentKeyRef.current,
    reset: () => {
      setErrorInfo(null);
      resetAttemptKey();
    },
  };
}

export default usePremiumPurchase;

