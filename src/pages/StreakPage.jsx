import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { useAuth } from '../features/auth/useAuth.js';
import { StreakCalendar } from '../features/dashboard/index.js';
import { PremiumLockOverlay } from '../features/premium/index.js';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import {
  Flame,
  Snowflake,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export function StreakPage() {
  const { isPremium } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11);

  const monthParam = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;

  const {
    data: streakData,
    isLoading: isStreakLoading,
    isError: isStreakError,
    error: streakError,
    refetch: refetchStreak,
  } = useQuery({
    queryKey: queryKeys.streak.root,
    queryFn: async () => {
      const res = await apiClient.get('/api/streak');
      return res?.data ?? res;
    },
    staleTime: 1000 * 60 * 2,
  });

  const {
    data: calendarData,
    isLoading: isCalendarLoading,
    isError: isCalendarError,
    error: calendarError,
    refetch: refetchCalendar,
  } = useQuery({
    queryKey: queryKeys.streak.calendar(monthParam),
    queryFn: async () => {
      const res = await apiClient.get(`/api/streak/calendar?month=${monthParam}`);
      return res?.data ?? res;
    },
    staleTime: 1000 * 60 * 5,
  });

  const freezeMutation = useMutation({
    mutationFn: async (datePayload) => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const body = typeof datePayload === 'string'
        ? { date: datePayload }
        : datePayload?.date
        ? datePayload
        : { date: yesterday };
      const res = await apiClient.post('/api/streak/freeze', body);
      return res?.data ?? res;
    },
    onSuccess: (data) => {
      toast.success(
        data?.message || 'Streak freeze successfully applied for today.',
        'Streak Protected'
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.streak.root });
      queryClient.invalidateQueries({ queryKey: queryKeys.streak.calendar(monthParam) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.student });
    },
    onError: (err) => {
      if (err?.code === 'PREMIUM_REQUIRED' || err?.status === 403) {
        window.dispatchEvent(
          new CustomEvent('skillbridge:premium-required', {
            detail: {
              feature: 'streak_freeze',
              message: 'Unlock Premium with SkillCoins to use Streak Freeze.',
            },
          })
        );
      }
      toast.error(
        err?.message || 'Failed to activate streak freeze. Please try again.',
        'Streak Freeze Failed'
      );
    },
  });

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const currentStreak = streakData?.current ?? streakData?.currentStreak;
  const longestStreak = streakData?.longest ?? streakData?.longestStreak;
  const nextMilestone = streakData?.nextMilestone ?? null;
  const freezeAvailable = streakData?.freezeAvailable ?? (!calendarData?.freezeUsedThisMonth && !calendarData?.isFrozen);
  const isFrozen = Boolean(calendarData?.isFrozen || streakData?.freezeUsed);
  const freezesRemaining = freezeAvailable ? 1 : 0;

  const isAnyError = isStreakError || isCalendarError;
  const errorObj = streakError || calendarError;

  const refetchAll = () => {
    refetchStreak();
    refetchCalendar();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8" data-testid="streak-page">
      {/* Header & Single H1 */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            Streak Calendar
          </h1>
          <span className="rounded-chip border border-amber/30 bg-amber/15 px-2.5 py-0.5 text-xs font-bold text-[#92400E] dark:text-amber">
            Daily Momentum
          </span>
        </div>
        <p className="mt-1 font-body text-sm text-[#4B5563] dark:text-surface-muted">
          Complete micro-tasks and verified milestones to maintain your active streak.
        </p>
      </div>

      {isAnyError && (
        <div
          role="alert"
          className="rounded-card border border-danger/30 bg-danger/10 p-4 text-sm text-danger dark:text-red-400 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{errorObj?.message || 'Failed to load streak statistics.'}</span>
          </div>
          <Button variant="outline" size="sm" onClick={refetchAll} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* Streak Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div data-testid="current-streak-card" className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
              Current Streak
            </span>
            <Flame className="h-5 w-5 text-amber" aria-hidden="true" />
          </div>
          <div className="mt-3 flex flex-col gap-1">
            <div className="flex items-baseline gap-2">
              {isStreakLoading ? (
                <Skeleton className="h-9 w-16" />
              ) : isStreakError ? (
                <span className="font-display text-2xl font-bold text-danger dark:text-red-400">-</span>
              ) : (
                <span className="font-display text-3xl font-extrabold text-surface-heading tabular-nums">
                  {currentStreak ?? 0}
                </span>
              )}
              <span className="text-xs text-[#4B5563] dark:text-surface-muted">days active</span>
            </div>
            {nextMilestone && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-chip border border-teal/30 bg-teal/10 px-2 py-0.5 text-[11px] font-semibold text-brand-text w-fit">
                Next milestone: {nextMilestone} days
              </span>
            )}
          </div>
        </div>

        <div data-testid="longest-streak-card" className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
              Longest Streak
            </span>
            <Sparkles className="h-5 w-5 text-brand-text" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {isStreakLoading ? (
              <Skeleton className="h-9 w-16" />
            ) : isStreakError ? (
              <span className="font-display text-2xl font-bold text-danger dark:text-red-400">-</span>
            ) : (
              <span className="font-display text-3xl font-extrabold text-surface-heading tabular-nums">
                {longestStreak ?? 0}
              </span>
            )}
            <span className="text-xs text-[#4B5563] dark:text-surface-muted">record consecutive days</span>
          </div>
        </div>

        <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
              Streak Freezes
            </span>
            <Snowflake className="h-5 w-5 text-brand-text" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {isStreakLoading || isCalendarLoading ? (
              <Skeleton className="h-9 w-12" />
            ) : (
              <span className="font-display text-3xl font-extrabold text-surface-heading tabular-nums">
                {freezesRemaining}
              </span>
            )}
            <span className="text-xs text-[#4B5563] dark:text-surface-muted">
              {isFrozen ? 'Protected today' : (freezeAvailable ? 'available this month' : 'used this month')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Calendar Card */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8 space-y-6">
        {/* Month Switcher Header */}
        <div className="flex items-center justify-between border-b border-surface-border pb-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">
            {calendarData?.monthName || `${currentMonth} / ${currentYear}`}
          </h2>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="inline-flex h-9 w-9 items-center justify-center rounded-card border border-surface-border text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="inline-flex h-9 w-9 items-center justify-center rounded-card border border-surface-border text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Heatmap Grid */}
        {isCalendarLoading ? (
          <div className="space-y-3 py-4" data-testid="calendar-loading">
            <Skeleton className="h-8 w-full rounded-md" />
            <Skeleton className="h-48 w-full rounded-card" />
          </div>
        ) : (
          <StreakCalendar
            variant="light"
            showWeekdays
            customDays={calendarData?.days}
            streakCount={currentStreak ?? 0}
            streakLabel={`${currentStreak ?? 0} Days`}
            ariaLabel={`Activity calendar for ${calendarData?.monthName || 'selected month'}`}
          />
        )}
      </div>

      {/* Streak Freeze Card with PremiumLockOverlay for Free Users */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-surface-heading flex items-center gap-2">
            <Snowflake className="h-5 w-5 text-brand-text" aria-hidden="true" />
            <span>Streak Freeze Protection</span>
          </h2>
          <p className="mt-1 text-xs text-[#4B5563] dark:text-surface-muted">
            Life happens. Freeze your streak for 24 hours to prevent losing your consecutive day counter when away.
          </p>
        </div>

        {!isPremium ? (
          <div data-testid="freeze-lock-container">
            <PremiumLockOverlay
              variant="light"
              isLocked={true}
              cost={60}
              duration="7 days"
              title="Streak Freeze (Premium Feature)"
              description="Keep your streak safe even when life gets busy. Premium is earned with SkillCoins, never bought with money."
              onUnlock={() => {
                window.dispatchEvent(
                  new CustomEvent('skillbridge:premium-required', {
                    detail: {
                      feature: 'streak_freeze',
                      message: 'Unlock Premium with SkillCoins to use Streak Freeze.',
                    },
                  })
                );
              }}
            >
              <div className="p-6 bg-surface-mutedBg rounded-card flex flex-col sm:flex-row items-center justify-between gap-4 min-h-[140px]">
                <div className="space-y-1 text-center sm:text-left">
                  <p className="text-base font-bold text-surface-heading">Freeze Today&apos;s Streak</p>
                  <p className="text-xs text-[#4B5563] dark:text-surface-muted">Maintains streak counter through tomorrow</p>
                </div>
                <Button variant="primary" disabled>
                  Activate Freeze
                </Button>
              </div>
            </PremiumLockOverlay>
          </div>
        ) : (
          <div
            data-testid="freeze-premium-active"
            className="flex flex-col gap-3 rounded-card border border-surface-border bg-brand-soft p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-text" aria-hidden="true" />
                <span className="text-sm font-bold text-surface-heading">
                  {isFrozen ? 'Streak Freeze Active Today' : 'Freeze Today’s Streak'}
                </span>
              </div>
              <p className="text-xs text-[#4B5563] dark:text-surface-muted">
                {isFrozen
                  ? 'Your streak is currently protected. You won’t lose progress if no tasks are completed today.'
                  : 'Protect your streak for the next 24 hours. (1 freeze remaining this month)'}
              </p>
            </div>

            <Button
              variant={isFrozen ? 'outline' : 'primary'}
              size="sm"
              disabled={isFrozen || freezeMutation.isPending}
              isLoading={freezeMutation.isPending}
              onClick={() => freezeMutation.mutate()}
              leftIcon={<Snowflake className="h-4 w-4" />}
            >
              {isFrozen ? 'Frozen Today' : 'Activate Freeze'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default StreakPage;
