import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { useAuth } from '../../auth/useAuth.js';
import { usePremiumPurchase } from '../hooks/usePremiumPurchase.js';
import { usePremiumPricing } from '../hooks/usePremiumPricing.js';
import { API_EVENTS } from '../../../lib/api/client.js';
import {
  Sparkles,
  Coins,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

/**
 * UpgradeDialog Component
 *
 * Accessible modal displaying premium pass plans, current coin balance,
 * and purchase action with idempotency enforcement.
 * Automatically listens to `skillbridge:premium-required` event.
 */
export function UpgradeDialog({
  isOpen: controlledIsOpen,
  onClose: controlledOnClose,
  initialPlanId: _initialPlanId = '7_days',
  featureNotice,
}) {
  const { user } = useAuth();
  const currentCoins = user?.coinBalance ?? user?.coins ?? 0;

  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [eventFeatureNotice, setEventFeatureNotice] = useState(null);

  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const { plans, isLoading: isPricingLoading } = usePremiumPricing();
  const {
    selectedPlanId,
    selectPlan,
    purchase,
    retry,
    isPurchasing,
    error,
    reset,
  } = usePremiumPurchase({
    onSuccess: () => {
      handleClose();
    },
  });

  // Listen to global API PREMIUM_REQUIRED event
  useEffect(() => {
    function handlePremiumRequiredEvent(e) {
      if (e?.detail?.feature) {
        setEventFeatureNotice(e.detail.feature);
      } else if (e?.detail?.message) {
        setEventFeatureNotice(e.detail.message);
      }
      setInternalIsOpen(true);
    }

    if (typeof window !== 'undefined') {
      window.addEventListener(API_EVENTS.PREMIUM_REQUIRED, handlePremiumRequiredEvent);
      return () => {
        window.removeEventListener(API_EVENTS.PREMIUM_REQUIRED, handlePremiumRequiredEvent);
      };
    }
  }, []);

  const handleClose = () => {
    reset();
    setEventFeatureNotice(null);
    if (isControlled) {
      controlledOnClose?.();
    } else {
      setInternalIsOpen(false);
    }
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) || plans[0];
  const requiredCoins = selectedPlan?.cost || 60;
  const hasEnoughCoins = currentCoins >= requiredCoins;
  const isInsufficientCoinsError = error?.code === 'INSUFFICIENT_COINS';

  const activeNotice = featureNotice || eventFeatureNotice;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={isPurchasing ? () => {} : handleClose}
      title="Unlock SkillBridge Premium"
      description="Earned with campus micro-work, never bought with money."
      size="md"
    >
      <div className="space-y-4 pt-1">
        {/* Optional Context Notice for the feature that triggered this */}
        {activeNotice && (
          <div
            role="note"
            className="border-amber/40 bg-amber/10 flex items-start gap-2.5 rounded-card border p-3 text-xs text-amber-950"
          >
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p className="font-medium">
              <span className="font-bold">Premium feature: </span>
              {activeNotice}
            </p>
          </div>
        )}

        {/* Current Coin Balance Card */}
        <div className="bg-surface-mutedBg flex items-center justify-between rounded-card border border-surface-border p-3.5">
          <div className="flex items-center gap-2">
            <div className="border-amber/30 bg-amber/20 flex h-8 w-8 items-center justify-center rounded-chip">
              <Coins className="h-4 w-4 text-amber-700" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-surface-muted">
                Your Available Balance
              </span>
              <p className="font-display text-base font-bold text-surface-heading">
                {currentCoins} SkillCoins
              </p>
            </div>
          </div>
          <span className="text-[11px] text-surface-muted">
            Zero cash value
          </span>
        </div>

        {/* Plan Selection Cards */}
        <div>
          <div
            id="pass-duration-label"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-surface-muted"
          >
            Choose Pass Duration
          </div>
          <div
            role="radiogroup"
            aria-labelledby="pass-duration-label"
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
          >
            {plans.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              const canAfford = currentCoins >= plan.cost;

              return (
                <div
                  key={plan.id}
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={0}
                  onClick={() => selectPlan(plan.id)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      selectPlan(plan.id);
                    }
                  }}
                  className={`relative flex cursor-pointer flex-col justify-between rounded-card border p-3.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    isSelected
                      ? 'border-amber bg-amber/5 shadow-soft ring-1 ring-amber'
                      : 'border-surface-border bg-surface-card hover:border-amber/40 hover:bg-surface-mutedBg'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-display text-sm font-bold text-surface-heading">{plan.name}</span>
                    {plan.badge && (
                      <Badge variant="warning" size="sm">
                        {plan.badge}
                      </Badge>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-surface-muted leading-tight">
                    {plan.description}
                  </p>

                  <div className="mt-3 flex items-baseline justify-between border-t border-surface-border/60 pt-2">
                    <span className="font-display text-lg font-extrabold text-surface-heading">
                      {plan.cost} <span className="text-xs font-normal text-surface-muted">coins</span>
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        canAfford ? 'text-[#15803d] dark:text-green-400' : 'text-danger dark:text-red-400'
                      }`}
                    >
                      {canAfford ? 'Affordable' : 'Need more coins'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Benefits Summary List */}
        <div className="space-y-1.5 rounded-card border border-surface-border bg-surface-card p-3 text-xs text-surface-text">
          <p className="font-semibold text-surface-heading">Included in every pass:</p>
          <ul className="space-y-1 text-[#4B5563] dark:text-surface-muted">
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
              <span>Full match breakdown with missing skills &amp; improvement tips</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
              <span>AI proposal assistant for application briefs</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
              <span>Personalized skill-gap roadmap &amp; campus task recommendations</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
              <span>Impact resume bullets &amp; LinkedIn summary generator</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
              <span>Organisation viewer telemetry &amp; full conversion analytics</span>
            </li>
          </ul>
        </div>

        {/* Insufficient Coins or Error Banner */}
        {(!hasEnoughCoins || isInsufficientCoinsError) && (
          <div
            role="alert"
            data-testid="insufficient-coins-banner"
            className="border-danger/25 bg-danger/5 flex items-start gap-2.5 rounded-card border p-3 text-xs text-danger dark:text-red-400"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger dark:text-red-400" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Insufficient SkillCoins</p>
              <p className="text-danger/90 leading-tight">
                You need {requiredCoins} SkillCoins for the {selectedPlan.duration} pass, but your
                balance is currently {currentCoins} coins.
              </p>
              <div className="pt-1">
                <Link
                  to="/tasks"
                  onClick={handleClose}
                  className="inline-flex items-center gap-1 font-bold text-brand-text hover:underline focus-visible:outline-none"
                >
                  <span>Browse campus tasks to earn coins</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <span className="mx-2 text-surface-border">|</span>
                <Link
                  to="/wallet"
                  onClick={handleClose}
                  className="font-bold text-brand-text hover:underline focus-visible:outline-none"
                >
                  View ways to earn in Wallet
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Generic Server Error Banner with Retry */}
        {error && !isInsufficientCoinsError && (
          <div
            role="alert"
            className="border-danger/25 bg-danger/5 flex items-start justify-between gap-2 rounded-card border p-3 text-xs text-danger dark:text-red-400"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{error.message}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={retry}
              leftIcon={<RefreshCw className="h-3 w-3" />}
              className="shrink-0"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Fairness Guarantee Note */}
        <div className="flex items-center gap-1.5 text-[11px] text-surface-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
          <span>Fairness rule: SkillBridge passes are never bought with real money.</span>
        </div>

        {/* Footer Buttons */}
        <div className="flex flex-col-reverse justify-end gap-2 pt-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isPurchasing}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            onClick={() => purchase()}
            isLoading={isPurchasing}
            disabled={!hasEnoughCoins || isPricingLoading}
            data-testid="purchase-pass-btn"
            leftIcon={<Coins className="h-4 w-4 text-amber-300" />}
            className="w-full sm:w-auto"
          >
            Unlock for {requiredCoins} SkillCoins
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export default UpgradeDialog;

