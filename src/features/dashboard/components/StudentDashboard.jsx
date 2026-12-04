import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { useAuth } from '../../auth/useAuth.js';
import { CoinChip } from '../../../components/ui/CoinChip.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { EmptyState } from '../../../components/ui/EmptyState.jsx';
import { StarRating } from '../../../components/ui/StarRating.jsx';
import { useToast } from '../../../components/ui/Toast.jsx';
import { ECONOMY } from '../../../config/economy.js';
import { getTaskTitle } from '../../../lib/taskHelpers.js';
import {
  Flame,
  Wallet,
  Clock,
  Briefcase,
  ArrowRight,
  AlertCircle,
  RotateCcw,
  Rocket,
  Trash2,
} from 'lucide-react';

export function StudentDashboard() {
  const { user, isPremium } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [boostTarget, setBoostTarget] = useState(null);
  const [actionError, setActionError] = useState('');

  const withdrawMutation = useMutation({
    mutationFn: async (applicationId) => {
      return apiClient.delete(`/api/applications/${encodeURIComponent(applicationId)}`);
    },
    onSuccess: () => {
      toast.success('Application withdrawn successfully. Your stake has been released.');
      setWithdrawTarget(null);
      setActionError('');
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.student });
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.root });
    },
    onError: (err) => {
      if (err.code === 'WITHDRAW_BLOCKED') {
        setActionError('Cannot withdraw after being selected for a paid task. Please contact the requester.');
      } else if (err.code === 'CANNOT_WITHDRAW') {
        setActionError('Application is no longer in applied status and cannot be withdrawn.');
      } else {
        setActionError(err.message || 'Failed to withdraw application.');
      }
    },
  });

  const boostMutation = useMutation({
    mutationFn: async (applicationId) => {
      return apiClient.post(`/api/applications/${encodeURIComponent(applicationId)}/boost`);
    },
    onSuccess: () => {
      toast.success('Application boosted! Your profile is now highlighted at the top of the applicant list.');
      setBoostTarget(null);
      setActionError('');
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.student });
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.root });
    },
    onError: (err) => {
      if (err.code === 'BOOST_LIMIT') {
        setActionError('You have already boosted an application this week. Limit: 1 boost per week.');
      } else if (err.code === 'INSUFFICIENT_COINS') {
        setActionError(`You need ${ECONOMY.APPLICATION_BOOST_COST} SkillCoins to boost. Complete more tasks or upgrade to Premium for free weekly boosts.`);
      } else if (err.code === 'ALREADY_BOOSTED') {
        setActionError('This application has already been boosted.');
      } else {
        setActionError(err.message || 'Failed to boost application.');
      }
    },
  });

  const confirmInviteMutation = useMutation({
    mutationFn: async ({ id, accept }) => {
      return apiClient.post(`/api/applications/${encodeURIComponent(id)}/confirm`, { accept });
    },
    onSuccess: (_, variables) => {
      toast.success(
        variables.accept
          ? 'Team invitation confirmed! You are now part of the task application.'
          : 'Team invitation declined.'
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.student });
    },
    onError: (err) => {
      if (err.code === 'INVITE_EXPIRED') {
        toast.error('This team invitation has expired (48-hour limit).');
      } else {
        toast.error(err.message || 'Failed to update team invitation.');
      }
    },
  });

  const {
    data: dashboardData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.dashboard.student,
    queryFn: async () => {
      const res = await apiClient.get('/api/dashboard/student');
      const raw = res?.data ?? res;
      if (!raw) return null;
      const rawWallet = raw.wallet || {};
      const balance = rawWallet.balance ?? raw.walletBalance ?? rawWallet.available ?? 0;
      const rawStreak = raw.streak || {};
      const currentStreak = rawStreak.current ?? rawStreak.currentStreak ?? 0;
      const longestStreak = rawStreak.longest ?? rawStreak.longestStreak ?? 0;
      return {
        ...raw,
        wallet: {
          ...rawWallet,
          balance,
          available: balance,
          lifetimeEarned: rawWallet.lifetimeEarned ?? balance,
          locked: rawWallet.locked ?? 0,
        },
        streak: {
          ...rawStreak,
          current: currentStreak,
          currentStreak,
          longest: longestStreak,
          longestStreak,
          freezesRemaining: rawStreak.freezesRemaining ?? (rawStreak.freezeUsedThisMonth ? 0 : 1),
        },
        activeTasks: raw.activeTasks || [],
        upcomingDeadlines: raw.upcomingDeadlines || [],
        recentApplications: raw.recentApplications || [],
        recentFeedback: raw.recentFeedback || raw.recentRevealedFeedback || [],
        recentRevealedFeedback: raw.recentFeedback || raw.recentRevealedFeedback || [],
        feedbackToGive: raw.feedbackToGive || [],
      };
    },
    staleTime: 1000 * 60 * 2,
  });

  const wallet = dashboardData?.wallet || { available: 0, locked: 0, lifetimeEarned: 0 };
  const streak = dashboardData?.streak || { currentStreak: 0, longestStreak: 0, freezesRemaining: 0 };
  const activeTasks = dashboardData?.activeTasks || [];
  const recentApplications = dashboardData?.recentApplications || [];
  const upcomingDeadlines = dashboardData?.upcomingDeadlines || [];
  const feedbackToGive = dashboardData?.feedbackToGive || [];
  const recentRevealedFeedback = dashboardData?.recentRevealedFeedback || [];

  return (
    <div className="space-y-8" data-testid="student-dashboard">
      {/* 1. Header & Welcome Banner with Single H1 */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
                Welcome back, {user?.name || 'Explorer'}!
              </h1>
              <Badge variant="teal" size="sm">
                Student
              </Badge>
            </div>
            <p className="mt-1.5 font-body text-sm text-[#4B5563] dark:text-surface-muted">
              Track your active campus micro-tasks, streak milestones, and verified credentials.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <CoinChip amount={wallet.available} size="lg" animateBounce />
            <Link
              to="/streak"
              className="flex items-center gap-1.5 rounded-chip border border-amber/30 bg-amber/15 px-3 py-1 text-sm font-bold text-[#92400E] dark:text-amber hover:bg-amber/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber"
              aria-label={`${streak.currentStreak} Day Streak - view calendar`}
            >
              <Flame className="h-4 w-4 text-amber" aria-hidden="true" />
              <span>{streak.currentStreak} Day Streak</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Global Error Banner if initial fetch fails */}
      {isError && (
        <div
          role="alert"
          className="rounded-card border border-danger/30 bg-danger/10 p-4 text-sm text-danger dark:text-red-400 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error?.message || 'Failed to load your student dashboard. Please try again.'}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* 2. Top Metric Summaries: Wallet Card + Streak Card */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Wallet Summary Block */}
        <div
          data-testid="dashboard-wallet-card"
          className="flex flex-col justify-between rounded-card border border-surface-border bg-surface-card p-6 shadow-soft"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                Campus Wallet
              </span>
              <Wallet className="h-5 w-5 text-brand-text" aria-hidden="true" />
            </div>

            {isLoading ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-4 w-48" />
              </div>
            ) : (
              <>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-surface-heading tabular-nums">
                    {wallet.available}
                  </span>
                  <span className="text-sm font-medium text-[#4B5563] dark:text-surface-muted">SkillCoins available</span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#4B5563] dark:text-surface-muted">
                  <span>
                    <strong className="text-surface-heading font-semibold tabular-nums">{wallet.locked}</strong> locked in stakes
                  </span>
                  <span>&bull;</span>
                  <span>
                    <strong className="text-surface-heading font-semibold tabular-nums">{wallet.lifetimeEarned}</strong> lifetime earned
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="mt-5 border-t border-surface-border pt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-[#4B5563] dark:text-surface-muted leading-tight">
              SkillCoins are points with no cash value and cannot be bought or redeemed for cash.
            </p>
            <Link
              to="/wallet"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
            >
              <span>Wallet Details</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Streak Summary Block */}
        <div
          data-testid="dashboard-streak-card"
          className="flex flex-col justify-between rounded-card border border-surface-border bg-surface-card p-6 shadow-soft"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                Daily Activity Streak
              </span>
              <Flame className="h-5 w-5 text-amber" aria-hidden="true" />
            </div>

            {isLoading ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-4 w-40" />
              </div>
            ) : (
              <>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-surface-heading tabular-nums">
                    {streak.currentStreak}
                  </span>
                  <span className="text-sm font-medium text-[#4B5563] dark:text-surface-muted">days consecutive</span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#4B5563] dark:text-surface-muted">
                  <span>
                    Best: <strong className="text-surface-heading font-semibold tabular-nums">{streak.longestStreak}</strong> days
                  </span>
                  <span>&bull;</span>
                  <span className="text-[#0B5C55] dark:text-teal-soft font-semibold">
                    {streak.freezesRemaining} streak freeze available
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="mt-5 border-t border-surface-border pt-3 flex items-center justify-between">
            <span className="text-[11px] text-[#4B5563] dark:text-surface-muted">
              Complete daily campus tasks to build your streak.
            </span>
            <Link
              to="/streak"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
            >
              <span>View Streak Calendar</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Active Tasks Section */}
      <section aria-labelledby="active-tasks-heading" className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="active-tasks-heading" className="font-display text-xl font-bold text-surface-heading">
              Active Tasks
            </h2>
            <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
              Verified campus micro-tasks assigned to you currently in progress
            </p>
          </div>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
          >
            <span>Explore More Tasks</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3" data-testid="active-tasks-loading">
            <Skeleton className="h-20 w-full rounded-card" />
            <Skeleton className="h-20 w-full rounded-card" />
          </div>
        ) : activeTasks.length > 0 ? (
          <div className="space-y-3" data-testid="active-tasks-list">
            {activeTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-3 rounded-card border border-surface-border bg-surface-mutedBg p-4 transition-all hover:border-teal/30 dark:hover:border-teal-soft/40 hover:bg-surface-card sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-surface-heading">
                      {getTaskTitle(task)}
                    </h3>
                    <Badge variant="teal" size="sm">
                      {task.progressStep || 'Assigned'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563] dark:text-surface-muted">
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                      <span>{task.organization}</span>
                    </span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                      <span>Due: {task.dueDate}</span>
                    </span>
                    <span>&bull;</span>
                    <span>{task.effortHours}h estimated effort</span>
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-surface-muted italic">
                    Deliverable: {task.deliverable}
                  </p>
                </div>

                <div className="shrink-0 pt-2 sm:pt-0">
                  <Link to={`/work/${task.id}`}>
                    <Button variant="primary" size="sm" className="w-full sm:w-auto">
                      Open Workspace
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Active Tasks"
            description="You do not have any assigned tasks in progress right now. Explore open listings to apply and start building your verified portfolio."
            action={
              <Link to="/tasks">
                <Button variant="primary" size="sm">
                  Browse Available Tasks
                </Button>
              </Link>
            }
          />
        )}
      </section>

      {/* 4. Two-Column Row: Recent Applications & Upcoming Deadlines */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Applications */}
        <section
          aria-labelledby="recent-apps-heading"
          className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft flex flex-col justify-between"
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 id="recent-apps-heading" className="font-display text-lg font-bold text-surface-heading">
                  Recent Applications
                </h2>
                <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
                  Status of tasks you applied for
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3" data-testid="recent-apps-loading">
                <Skeleton className="h-14 w-full rounded-md" />
                <Skeleton className="h-14 w-full rounded-md" />
              </div>
            ) : recentApplications.length > 0 ? (
              <div className="space-y-2.5" data-testid="recent-apps-list">
                {recentApplications.map((app) => {
                  const isInvited = Boolean(app.isInvite || app.needsConfirmation || app.status === 'invited');
                  const isPending = (app.status === 'pending' || app.status === 'applied') && !isInvited;
                  const isAccepted = app.status === 'accepted' || app.status === 'selected';
                  const isBoosted = Boolean(app.boosted || app.isBoosted);
                  return (
                    <div
                      key={app.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-surface-border bg-surface-mutedBg p-3 text-xs"
                      data-testid={`application-row-${app.id}`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/tasks/${app.taskId}`}
                            className="font-semibold text-surface-heading hover:text-teal hover:underline line-clamp-1"
                          >
                            {app.taskTitle}
                          </Link>
                          {isBoosted && (
                            <Badge variant="amber" size="sm" className="gap-1 font-bold">
                              <Rocket className="h-3 w-3" aria-hidden="true" />
                              <span>Boosted</span>
                            </Badge>
                          )}
                        </div>
                        <p className="text-[#4B5563] dark:text-surface-muted truncate">{app.organization}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isInvited && (
                          <div className="flex items-center gap-1.5">
                            <Badge variant="teal" size="sm">
                              Team Invite
                            </Badge>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => confirmInviteMutation.mutate({ id: app.id, accept: true })}
                              isLoading={confirmInviteMutation.isPending}
                              className="py-0.5 px-2 text-[11px] h-7"
                              data-testid={`confirm-invite-${app.id}`}
                            >
                              Confirm
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => confirmInviteMutation.mutate({ id: app.id, accept: false })}
                              isLoading={confirmInviteMutation.isPending}
                              className="py-0.5 px-2 text-[11px] h-7 text-danger dark:text-red-400 hover:bg-danger/10"
                              data-testid={`decline-invite-${app.id}`}
                            >
                              Decline
                            </Button>
                          </div>
                        )}
                        {isPending && (
                          <>
                            <Badge variant="amber" size="sm">
                              Under Review
                            </Badge>
                            {!isBoosted && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setActionError('');
                                  setBoostTarget(app);
                                }}
                                className="py-0.5 px-2 text-[11px] h-7 gap-1 border-amber/40 text-[#92400E] dark:text-amber hover:bg-amber/10"
                                aria-label={`Boost application for ${app.taskTitle}`}
                              >
                                <Rocket className="h-3 w-3 text-[#92400E] dark:text-amber" aria-hidden="true" />
                                <span>Boost</span>
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setActionError('');
                                setWithdrawTarget(app);
                              }}
                              className="py-0.5 px-2 text-[11px] h-7 text-danger dark:text-red-400 hover:bg-danger/10"
                              aria-label={`Withdraw application for ${app.taskTitle}`}
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Withdraw</span>
                            </Button>
                          </>
                        )}
                        {isAccepted && (
                          <Badge variant="teal" size="sm">
                            Accepted
                          </Badge>
                        )}
                        {!isPending && !isAccepted && (
                          <Badge variant="neutral" size="sm">
                            {app.status === 'withdrawn' ? 'Withdrawn' : 'Not Selected'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No Applications"
                description="You haven't applied for any tasks yet."
              />
            )}
          </div>
        </section>

        {/* Upcoming Deadlines */}
        <section
          aria-labelledby="deadlines-heading"
          className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft flex flex-col justify-between"
        >
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 id="deadlines-heading" className="font-display text-lg font-bold text-surface-heading">
                  Upcoming Deadlines
                </h2>
                <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
                  Stay ahead on scheduled milestone deliveries
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3" data-testid="deadlines-loading">
                <Skeleton className="h-14 w-full rounded-md" />
                <Skeleton className="h-14 w-full rounded-md" />
              </div>
            ) : upcomingDeadlines.length > 0 ? (
              <div className="space-y-2.5" data-testid="deadlines-list">
                {upcomingDeadlines.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 rounded-md border border-surface-border bg-surface-mutedBg p-3 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-semibold text-surface-heading line-clamp-1">{item.taskTitle}</p>
                      <p className="text-[#4B5563] dark:text-surface-muted">
                        {new Date(item.deadline).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <span className="rounded-chip border border-amber/30 bg-amber/15 px-2.5 py-1 text-[11px] font-bold text-[#92400E] dark:text-amber">
                        Due in {item.daysRemaining} days
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No Upcoming Deadlines"
                description="You're all caught up with no impending deadlines."
              />
            )}
          </div>
        </section>
      </div>

      {/* 5. Two-Column Row: Feedback to Give & Recent Revealed Feedback */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Feedback to Give */}
        <section
          aria-labelledby="feedback-give-heading"
          className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft flex flex-col justify-between"
        >
          <div>
            <div className="mb-4">
              <h2 id="feedback-give-heading" className="font-display text-lg font-bold text-surface-heading">
                Feedback to Give
              </h2>
              <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
                Mutual reviews awaiting your submission to reveal mutual ratings
              </p>
            </div>

            {isLoading ? (
              <div className="space-y-3" data-testid="feedback-give-loading">
                <Skeleton className="h-20 w-full rounded-md" />
              </div>
            ) : feedbackToGive.length > 0 ? (
              <div className="space-y-3" data-testid="feedback-give-list">
                {feedbackToGive.map((item) => (
                  <div
                    key={item.taskId}
                    className="rounded-card border border-surface-border bg-brand-soft p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-surface-heading">{item.taskTitle}</span>
                      <span className="text-[11px] text-[#4B5563] dark:text-surface-muted">{item.organization}</span>
                    </div>
                    <p className="text-[#4B5563] dark:text-surface-muted leading-relaxed">
                      Task accepted! Submit your review to unlock both sides under our double-blind review policy.
                    </p>
                    <div className="pt-1 flex justify-end">
                      <Link to={item.link || `/work/${item.taskId}`}>
                        <Button variant="secondary" size="sm">
                          Give Feedback
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No Pending Feedback"
                description="You have no tasks awaiting review submission."
              />
            )}
          </div>
        </section>

        {/* Recent Revealed Feedback */}
        <section
          aria-labelledby="feedback-revealed-heading"
          className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft flex flex-col justify-between"
        >
          <div>
            <div className="mb-4">
              <h2 id="feedback-revealed-heading" className="font-display text-lg font-bold text-surface-heading">
                Recent Verified Feedback
              </h2>
              <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
                Double-blind feedback unlocked after both parties submitted
              </p>
            </div>

            {isLoading ? (
              <div className="space-y-3" data-testid="feedback-revealed-loading">
                <Skeleton className="h-24 w-full rounded-md" />
              </div>
            ) : recentRevealedFeedback.length > 0 ? (
              <div className="space-y-3" data-testid="feedback-revealed-list">
                {recentRevealedFeedback.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-card border border-surface-border bg-surface-mutedBg p-4 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-surface-heading">{rev.taskTitle}</span>
                      <StarRating value={rev.rating || 5} readonly size="sm" />
                    </div>
                    <p className="text-surface-heading font-body italic">&ldquo;{rev.comment}&rdquo;</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-surface-border text-[11px] text-[#4B5563] dark:text-surface-muted">
                      <div className="flex flex-wrap gap-1">
                        {rev.tags?.map((t) => (
                          <span
                            key={t}
                            className="rounded-chip border border-surface-border bg-surface-card px-2 py-0.5 text-[10px] font-semibold text-brand-text"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      <span>{rev.organization}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No Revealed Feedback Yet"
                description="Complete tasks and submit mutual reviews to build your verified feedback history."
              />
            )}
          </div>
        </section>
      </div>

      {/* Withdraw Application Confirmation Dialog */}
      <Dialog
        isOpen={Boolean(withdrawTarget)}
        onClose={() => {
          setWithdrawTarget(null);
          setActionError('');
        }}
        title="Withdraw Application"
        description="Confirm withdrawing your task application"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#4B5563] dark:text-surface-muted">
            Are you sure you want to withdraw your application for{' '}
            <strong className="text-surface-heading">{withdrawTarget?.taskTitle}</strong>?
          </p>
          <p className="text-xs text-[#4B5563] dark:text-surface-muted">
            Any SkillCoins held as a paid-work claim stake will be released back to your available balance immediately.
          </p>

          {actionError && (
            <div role="alert" className="rounded-md border border-danger/30 bg-danger/10 p-3 text-xs text-danger dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setWithdrawTarget(null);
                setActionError('');
              }}
              disabled={withdrawMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => withdrawMutation.mutate(withdrawTarget.id)}
              isLoading={withdrawMutation.isPending}
              data-testid="confirm-withdraw-btn"
            >
              Withdraw Application
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Boost Application Dialog */}
      <Dialog
        isOpen={Boolean(boostTarget)}
        onClose={() => {
          setBoostTarget(null);
          setActionError('');
        }}
        title="Boost Application"
        description="Highlight your application to campus requesters"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#4B5563] dark:text-surface-muted">
            Boost your application for{' '}
            <strong className="text-surface-heading">{boostTarget?.taskTitle}</strong>.
          </p>
          <div className="rounded-card border border-amber/30 bg-amber/10 p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-bold text-surface-heading">
              <span>Boost Placement:</span>
              <span className="text-amber">Top of Applicant List</span>
            </div>
            <div className="flex items-center justify-between text-[#4B5563] dark:text-surface-muted">
              <span>Cost:</span>
              <span className="font-semibold text-surface-heading">
                {isPremium ? 'Free (Premium Benefit)' : `${ECONOMY.APPLICATION_BOOST_COST} SkillCoins`}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#4B5563] dark:text-surface-muted">
              <span>Fairness Rule:</span>
              <span>1 boost per calendar week</span>
            </div>
          </div>

          {actionError && (
            <div role="alert" className="rounded-md border border-danger/30 bg-danger/10 p-3 text-xs text-danger dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setBoostTarget(null);
                setActionError('');
              }}
              disabled={boostMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => boostMutation.mutate(boostTarget.id)}
              isLoading={boostMutation.isPending}
              data-testid="confirm-boost-btn"
              leftIcon={<Rocket className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {isPremium ? 'Boost Free' : `Boost for ${ECONOMY.APPLICATION_BOOST_COST} Coins`}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default StudentDashboard;
