import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../features/auth/useAuth.js';
import { usePremiumPricing } from '../features/premium/hooks/usePremiumPricing.js';
import { UpgradeDialog } from '../features/premium/components/UpgradeDialog.jsx';
import { PricingSection } from '../features/premium/components/PricingSection.jsx';
import { premiumApi } from '../features/premium/api/premiumApi.js';
import { queryClient, queryKeys } from '../lib/api/query.js';
import { ECONOMY } from '../config/economy.js';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import {
  Sparkles,
  Coins,
  Check,
  ShieldCheck,
  TrendingUp,
  FileText,
  Compass,
  Eye,
  Bookmark,
  Flame,
  Clock,
  Award,
  CheckSquare,
  MessageSquare,
} from 'lucide-react';

export function PremiumPage() {
  const { user } = useAuth();
  const { data: premiumStatus } = useQuery({
    queryKey: queryKeys.premium.status,
    queryFn: () => premiumApi.getStatus(),
    enabled: Boolean(user),
  });

  const isPremium = Boolean(premiumStatus?.isPremium || user?.isPremium);
  const expiresAt = premiumStatus?.premiumUntil || premiumStatus?.expiresAt;
  const daysRemaining = premiumStatus?.daysRemaining;
  const currentCoins = user?.coinBalance ?? user?.coins ?? 0;
  const { plans } = usePremiumPricing();
  const toast = useToast();

  const [duration, setDuration] = useState('30d');
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [selectedPlanForUpgrade, setSelectedPlanForUpgrade] = useState('30_days');
  const [isTogglingMock, setIsTogglingMock] = useState(false);

  const plan7d = plans.find((p) => p.plan === '7d' || p.id === '7_days') || {
    id: '7_days',
    days: 7,
    cost: ECONOMY.PREMIUM_7_DAYS_COST,
  };
  const plan30d = plans.find((p) => p.plan === '30d' || p.id === '30_days') || {
    id: '30_days',
    days: 30,
    cost: ECONOMY.PREMIUM_30_DAYS_COST,
  };

  const cost7d = plan7d.cost ?? ECONOMY.PREMIUM_7_DAYS_COST;
  const cost30d = plan30d.cost ?? ECONOMY.PREMIUM_30_DAYS_COST;
  const perDay7d = cost7d / (plan7d.days || 7);
  const perDay30d = cost30d / (plan30d.days || 30);
  const savingsPct = perDay7d > 0 ? Math.round((1 - perDay30d / perDay7d) * 100) : 0;
  const is30dCheaperPerDay = perDay30d < perDay7d;

  const activePlan = duration === '30d' ? plan30d : plan7d;
  const activeCost = duration === '30d' ? cost30d : cost7d;
  const activeDays = duration === '30d' ? (plan30d.days || 30) : (plan7d.days || 7);
  const canAfford = currentCoins >= activeCost;

  const handleOpenUpgrade = useCallback(
    (planId) => {
      const resolved = planId || (duration === '30d' ? '30_days' : '7_days');
      setSelectedPlanForUpgrade(resolved);
      setIsUpgradeOpen(true);
    },
    [duration]
  );

  const handleToggleMock = async () => {
    try {
      setIsTogglingMock(true);
      await premiumApi.toggleMockPremium();
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
      await queryClient.invalidateQueries({ queryKey: ['premium'] });
      toast.success(
        `Switched mock status: you are now ${!isPremium ? 'Premium' : 'Free'}.`,
        'Mock State Toggled'
      );
    } catch {
      toast.error('Failed to toggle mock premium state.');
    } finally {
      setIsTogglingMock(false);
    }
  };

  const pricingCards = useMemo(() => {
    const formattedExpiry = expiresAt ? new Date(expiresAt).toLocaleDateString() : null;

    const freeCta = !user
      ? { label: 'Get started', href: '/register', testId: 'free-plan-cta' }
      : isPremium
        ? {
            label: formattedExpiry ? `Premium active until ${formattedExpiry}` : 'Premium active',
            disabled: true,
            testId: 'free-plan-cta',
          }
        : { label: 'Current plan', disabled: true, testId: 'free-plan-cta' };

    const premiumCta = !user
      ? { label: 'Sign in to unlock', href: '/login', featured: true, testId: 'premium-plan-cta' }
      : {
          label: isPremium
            ? `Extend for ${activeCost} SC`
            : `Unlock for ${activeCost} SC`,
          featured: true,
          onClick: () => handleOpenUpgrade(activePlan.id),
          testId: 'premium-plan-cta',
        };

    const premiumHint = user ? (
      canAfford ? (
        <span>Covered by your {currentCoins} SC balance</span>
      ) : (
        <span>
          Need {activeCost - currentCoins} more SC &mdash;{' '}
          <Link to="/tasks" className="font-semibold text-brand-text underline">
            earn on tasks
          </Link>{' '}
          or{' '}
          <Link to="/wallet" className="font-semibold text-brand-text underline">
            check wallet
          </Link>
        </span>
      )
    ) : (
      <span>Earn 100 welcome SC on sign up</span>
    );

    return [
      {
        id: 'free',
        name: 'Free',
        description: 'Explore verified campus micro-tasks and build your Impact Passport.',
        price: { '7d': 0, '30d': 0 },
        periodLabel: { '7d': 'forever', '30d': 'forever' },
        accent: '#0f766e',
        cta: freeCta,
        features: [
          {
            label: 'Browse & apply to campus micro-tasks',
            icon: <CheckSquare className="h-4 w-4" />,
          },
          {
            label: 'Basic match score on task cards',
            icon: <TrendingUp className="h-4 w-4" />,
          },
          {
            label: '100 welcome SkillCoins & +20 per task',
            icon: <Coins className="h-4 w-4" />,
          },
          {
            label: 'Verified Impact Passport & PDF export',
            icon: <Award className="h-4 w-4" />,
          },
          {
            label: 'Two-way blind reviews & daily streak',
            icon: <MessageSquare className="h-4 w-4" />,
          },
        ],
      },
      {
        id: 'premium',
        name: 'Premium',
        description:
          'Unlock match intelligence, career roadmaps, and AI tools with earned SkillCoins.',
        price: { '7d': cost7d, '30d': cost30d },
        periodLabel: {
          '7d': `/ 7 days (~${perDay7d.toFixed(1)} SC/day)`,
          '30d': `/ 30 days (${perDay30d.toFixed(1)} SC/day)`,
        },
        accent: '#f59e0b',
        featured: true,
        badge: duration === '30d' && is30dCheaperPerDay ? 'Best value' : undefined,
        cta: premiumCta,
        ctaHint: premiumHint,
        features: [
          {
            label: 'Full match breakdown & gap tips',
            icon: <TrendingUp className="h-4 w-4" />,
          },
          {
            label: 'Early access to new campus tasks',
            icon: <Clock className="h-4 w-4" />,
          },
          {
            label: 'Organisation profile viewer insights',
            icon: <Eye className="h-4 w-4" />,
          },
          {
            label: 'Performance telemetry & analytics',
            icon: <TrendingUp className="h-4 w-4" />,
          },
          {
            label: 'AI proposal writing assistant',
            icon: <Sparkles className="h-4 w-4" />,
          },
          {
            label: 'Personalized skill-gap roadmap',
            icon: <Compass className="h-4 w-4" />,
          },
          {
            label: 'Impact Resume & LinkedIn generator',
            icon: <FileText className="h-4 w-4" />,
          },
          {
            label: 'Saved searches & alerts (up to 5)',
            icon: <Bookmark className="h-4 w-4" />,
          },
          {
            label: 'Monthly streak freeze protection',
            icon: <Flame className="h-4 w-4" />,
          },
        ],
      },
    ];
  }, [
    user,
    isPremium,
    expiresAt,
    activeCost,
    activePlan.id,
    canAfford,
    currentCoins,
    cost7d,
    cost30d,
    perDay7d,
    perDay30d,
    duration,
    is30dCheaperPerDay,
    handleOpenUpgrade,
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-3 py-4 sm:px-6 sm:py-8">
      {/* Current Membership Status & Action Banner */}
      {user && (
        <div className="rounded-card border border-surface-border bg-surface-card p-5 sm:p-6 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                  isPremium
                    ? 'bg-amber/20 text-amber-800 dark:text-amber-300'
                    : 'bg-surface-mutedBg text-surface-muted'
                }`}
              >
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                    Current Status
                  </span>
                  {isPremium ? (
                    <Badge variant="teal">Active Premium Member</Badge>
                  ) : (
                    <Badge variant="muted">Free Student Plan</Badge>
                  )}
                </div>
                <p className="font-display text-lg font-bold text-surface-heading">
                  {isPremium
                    ? `All Premium Features Unlocked${expiresAt ? ` • Valid until ${new Date(expiresAt).toLocaleDateString()}` : ''}${daysRemaining !== undefined ? ` (${daysRemaining}d left)` : ''}`
                    : 'Upgrade with your earned SkillCoins'}
                </p>
                <p className="text-xs text-surface-muted">
                  Available Wallet Balance:{' '}
                  <span className="font-bold text-surface-heading">{currentCoins} SkillCoins</span>{' '}
                  (Virtual points, not money)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {(import.meta.env.VITE_DEMO_MODE === 'true' ||
                (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW !== 'false')) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleMock}
                  isLoading={isTogglingMock}
                  data-testid="mock-toggle-premium-btn"
                  className="text-xs border-dashed"
                  title="Development helper to toggle premium state without spending coins"
                >
                  Mock Toggle ({isPremium ? 'to Free' : 'to Premium'})
                </Button>
              )}

              <Button
                variant="primary"
                onClick={() => handleOpenUpgrade(activePlan.id)}
                leftIcon={<Coins className="h-4 w-4 text-amber-200" />}
                data-testid="open-upgrade-dialog-btn"
              >
                {isPremium ? 'Extend Membership' : 'Get Premium Pass'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Section */}
      <PricingSection
        badge="Earned With Campus Work"
        title="SkillBridge Premium"
        description="Unlock advanced match intelligence, career roadmaps, and telemetry using virtual SkillCoins earned from verified campus tasks."
        plans={pricingCards}
        duration={duration}
        onDurationChange={setDuration}
        durationLabels={{ '7d': '7 days', '30d': '30 days' }}
        discountLabel={savingsPct > 0 ? `Save ${savingsPct}%` : null}
        footnote="SkillCoins are virtual points, not money. They cannot be bought, sold, or redeemed."
        liveAnnouncement={`Premium for ${activeDays} days costs ${activeCost} SkillCoins`}
      />

      {/* The Fairness Rule Callout */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-teal text-sand">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-surface-heading">
              The SkillBridge Fairness Guarantee
            </h2>
            <p className="font-body text-xs sm:text-sm leading-relaxed text-surface-muted">
              SkillBridge is committed to equal campus opportunity. Premium passes are strictly
              earned through your contributions on campus micro-work tasks. SkillCoins are virtual
              points with zero cash value and cannot be bought, sold, or transferred.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-brand-text">
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-leaf" aria-hidden="true" /> No money or external payments
              </span>
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-leaf" aria-hidden="true" /> Zero pay-to-win advantages
              </span>
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-leaf" aria-hidden="true" /> Points have zero monetary value
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Upgrade Dialog */}
      <UpgradeDialog
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        initialPlanId={selectedPlanForUpgrade}
      />
    </div>
  );
}

export default PremiumPage;
