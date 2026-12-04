import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../features/auth/useAuth.js';
import { usePremiumPricing } from '../features/premium/hooks/usePremiumPricing.js';
import { UpgradeDialog } from '../features/premium/components/UpgradeDialog.jsx';
import { premiumApi } from '../features/premium/api/premiumApi.js';
import { queryClient, queryKeys } from '../lib/api/query.js';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import {
  Sparkles,
  Coins,
  Check,
  ShieldCheck,
  Zap,
  TrendingUp,
  FileText,
  Compass,
  Eye,
  Bookmark,
  Flame,
  ArrowRight,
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

  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [selectedPlanForUpgrade, setSelectedPlanForUpgrade] = useState('7_days');
  const [isTogglingMock, setIsTogglingMock] = useState(false);

  const handleOpenUpgrade = (planId = '7_days') => {
    setSelectedPlanForUpgrade(planId);
    setIsUpgradeOpen(true);
  };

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

  const benefits = [
    {
      icon: TrendingUp,
      title: 'Full Match Breakdown',
      description:
        'See exact weighted score components, matched skills, gap skills, and actionable tips to reach 95%+ match on every task.',
      link: '/tasks',
      linkLabel: 'View on any task detail',
    },
    {
      icon: Eye,
      title: 'Organisation Viewer Insights',
      description:
        'Discover which verified campus organisations, faculty coordinators, and student clubs viewed your Impact Passport.',
      link: '/profile/views',
      linkLabel: 'Explore viewer insights',
    },
    {
      icon: Zap,
      title: 'Performance Telemetry & Analytics',
      description:
        'Interactive charts tracking weekly discovery reach, application conversion rates, and skill search appearances.',
      link: '/analytics',
      linkLabel: 'Open analytics dashboard',
    },
    {
      icon: Sparkles,
      title: 'AI Proposal Writing Assistant',
      description:
        'Draft personalized application notes tailored to specific task briefs in one click, with editable AI-drafted assistance.',
      link: '/tasks',
      linkLabel: 'Try in application dialogs',
    },
    {
      icon: Compass,
      title: 'Personalized Skill-Gap Roadmaps',
      description:
        'Actionable career trajectories comparing your current skills with target campus roles, with recommended micro-tasks.',
      link: '/roadmap',
      linkLabel: 'View career roadmap',
    },
    {
      icon: FileText,
      title: 'Impact Resume & LinkedIn Generator',
      description:
        'Transform your verified completed tasks and reviews into quantifiable STAR-format resume bullets and summaries.',
      link: '/tools/resume',
      linkLabel: 'Generate resume bullets',
    },
    {
      icon: Bookmark,
      title: 'Unlimited Saved Searches & Alerts',
      description:
        'Save multiple custom search configurations and receive instant notifications when matching opportunities are posted.',
      link: '/tasks/saved-searches',
      linkLabel: 'Manage saved searches',
    },
    {
      icon: Flame,
      title: 'Streak Freeze Protection',
      description:
        'Preserve your hard-earned daily activity streak and coin multiplier during heavy coursework or exam weeks.',
      link: '/streak',
      linkLabel: 'Manage on Streak Calendar',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-3 py-4 sm:px-6 sm:py-8">
      {/* Header with single visible h1 */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 rounded-chip border border-amber/40 bg-amber/15 px-3 py-1 text-xs font-bold text-amber-950 shadow-soft">
          <Sparkles className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
          <span>Earned Through Campus Work &bull; Never Bought With Money</span>
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-surface-heading sm:text-4xl">
          SkillBridge Premium
        </h1>

        <p className="font-body text-sm text-[#4B5563] dark:text-surface-muted sm:text-base leading-relaxed">
          Unlock advanced match intelligence, career roadmaps, and telemetry to accelerate your
          learning journey and verified Impact Passport credentials.
        </p>
      </div>

      {/* Current Membership Status & Action Banner */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                isPremium ? 'bg-amber/20 text-amber-700' : 'bg-surface-page text-surface-muted'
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
                <span className="font-bold text-surface-heading">{currentCoins} SkillCoins</span> (Zero cash
                value)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {(import.meta.env.VITE_DEMO_MODE === 'true' || (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW !== 'false')) && (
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
              onClick={() => handleOpenUpgrade('7_days')}
              leftIcon={<Coins className="h-4 w-4 text-amber-300" />}
              data-testid="open-upgrade-dialog-btn"
            >
              {isPremium ? 'Extend Membership' : 'Get Premium Pass'}
            </Button>
          </div>
        </div>
      </div>

      {/* Pricing Cards Section */}
      <div>
        <div className="mb-4 text-center">
          <h2 className="font-display text-xl font-bold text-surface-heading">Choose Your Pass Duration</h2>
          <p className="text-xs text-surface-muted">
            All passes include complete access to every premium feature.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 max-w-2xl mx-auto">
          {plans.map((plan) => {
            const canAfford = currentCoins >= plan.cost;

            return (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-card border border-surface-border bg-surface-card p-6 shadow-soft transition-all hover:border-amber/50 hover:shadow-soft-lg"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-bold text-surface-heading">{plan.name}</span>
                    {plan.badge && <Badge variant="warning">{plan.badge}</Badge>}
                  </div>

                  <p className="text-xs text-surface-muted leading-relaxed">
                    {plan.description}
                  </p>

                  <div className="flex items-baseline gap-1 pt-2">
                    <span className="font-display text-3xl font-extrabold text-surface-heading">
                      {plan.cost}
                    </span>
                    <span className="text-xs text-surface-muted font-medium">SkillCoins</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-surface-border/60">
                  <Button
                    variant={plan.id === '7_days' ? 'primary' : 'outline'}
                    onClick={() => handleOpenUpgrade(plan.id)}
                    className="w-full justify-center"
                    leftIcon={<Coins className="h-4 w-4 text-amber-400" />}
                  >
                    Unlock for {plan.cost} coins
                  </Button>
                  <p className="mt-2 text-center text-[11px] text-surface-muted">
                    {canAfford ? 'Covered by your coin balance' : 'Complete tasks to earn coins'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Complete Benefits Grid */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-surface-heading">Everything in Premium</h2>
          <p className="text-xs text-surface-muted">
            Designed to help you stand out to campus organisations and build verified skills.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex flex-col justify-between rounded-card border border-surface-border bg-surface-card p-4 shadow-soft"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-chip bg-brand-soft text-brand-text mb-3">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-surface-heading">{b.title}</h3>
                  <p className="mt-1 text-xs text-[#4B5563] dark:text-surface-muted leading-relaxed">{b.description}</p>
                </div>

                <div className="mt-4 pt-2 border-t border-surface-border/60">
                  <Link
                    to={b.link}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-text hover:underline"
                  >
                    <span>{b.linkLabel}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* The Fairness Rule Callout */}
      <div className="rounded-card border border-surface-border bg-surface-mutedBg p-6 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-teal text-sand">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-surface-heading">
              The SkillBridge Fairness Guarantee
            </h2>
            <p className="font-body text-xs text-[#4B5563] dark:text-surface-muted sm:text-sm leading-relaxed">
              SkillBridge is committed to equal campus opportunity. Premium passes are strictly
              earned through your contributions on campus micro-work tasks. They cannot be purchased,
              sold, or transferred with fiat currency, credit cards, or cash.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-brand-text">
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-green-400" /> No credit cards accepted
              </span>
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-green-400" /> Zero pay-to-win advantages
              </span>
              <span className="flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-green-400" /> Points have zero monetary value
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

