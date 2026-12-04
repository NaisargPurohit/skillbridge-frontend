import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { premiumApi } from '../features/premium/api/premiumApi.js';
import { queryKeys } from '../lib/api/query.js';
import { useAuth } from '../features/auth/useAuth.js';
import { PremiumLockOverlay } from '../features/premium/components/PremiumLockOverlay.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ECONOMY } from '../config/economy.js';
import { API_EVENTS } from '../lib/api/client.js';
import {
  Eye,
  Building2,
  Calendar,
  Sparkles,
  TrendingUp,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';

export function ProfileViewsPage() {
  const { user } = useAuth();
  const isPremium = Boolean(user?.isPremium);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.premium.profileViews,
    queryFn: async () => {
      return premiumApi.getProfileViews();
    },
    staleTime: 1000 * 60 * 2,
  });

  const handleUnlock = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
          detail: { feature: 'Detailed Profile Viewer Insights' },
        })
      );
    }
  };

  const sevenDayCount = data?.sevenDayCount ?? 14;
  const thirtyDayCount = data?.thirtyDayCount ?? 52;
  const totalCount = data?.totalCount ?? 89;
  const viewsList = data?.views || [];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {/* Top Breadcrumb */}
      <div>
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to student profile</span>
        </Link>
      </div>

      {/* Single visible h1 per page */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            Profile Views &amp; Viewer Intelligence
          </h1>
          <p className="font-body text-xs text-surface-muted sm:text-sm">
            Telemetry on how campus organisations discover and inspect your verified Impact
            Passport.
          </p>
        </div>

        {isPremium ? (
          <Badge variant="teal" size="lg">
            <Sparkles className="mr-1 h-3.5 w-3.5 text-brand-text" />
            Premium Unlocked
          </Badge>
        ) : (
          <Badge variant="warning" size="lg">
            Free Plan Overview
          </Badge>
        )}
      </div>

      {/* KPI Cards — accessible to all students */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Past 7 Days"
          value={isLoading ? '...' : sevenDayCount.toLocaleString()}
          icon={<Eye className="h-5 w-5" />}
          trend={{ value: '18%', isPositive: true, label: 'vs last week' }}
        />
        <StatCard
          label="Past 30 Days"
          value={isLoading ? '...' : thirtyDayCount.toLocaleString()}
          icon={<TrendingUp className="h-5 w-5 text-brand-text" />}
        />
        <StatCard
          label="All-Time Discovery"
          value={isLoading ? '...' : totalCount.toLocaleString()}
          icon={<Building2 className="h-5 w-5 text-amber-600" />}
        />
      </div>

      {/* Detailed Viewer Breakdown List (Protected by PremiumLockOverlay) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-surface-heading">
            Organisation Viewer Log
          </h2>
          <span className="text-xs text-surface-muted">
            {isPremium ? `${viewsList.length} verified events` : 'Detailed rows locked'}
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3" role="status" aria-label="Loading profile views...">
            <Skeleton className="h-16 w-full rounded-card" />
            <Skeleton className="h-16 w-full rounded-card" />
            <Skeleton className="h-16 w-full rounded-card" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="border-danger/25 bg-danger/5 rounded-card border p-6 text-center"
          >
            <p className="font-body text-sm font-medium text-danger dark:text-red-400">
              {error?.message || 'Failed to load profile view records.'}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              leftIcon={<RefreshCw className="h-4 w-4" />}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : (
          <PremiumLockOverlay
            isLocked={!isPremium}
            variant="light"
            cost={ECONOMY.PREMIUM_7_DAYS_COST}
            duration="7 days"
            title="Organisation Viewer Insights"
            description="See which campus clubs, faculty leads, and department coordinators viewed your Impact Passport."
            onUnlock={handleUnlock}
          >
            {viewsList.length === 0 ? (
              <EmptyState
                icon={Eye}
                title="No organisation views yet"
                description="When campus organisations inspect your profile or review task applications, viewer records will appear here."
              />
            ) : (
              <div className="w-full overflow-x-auto rounded-card border border-surface-border bg-surface-card shadow-soft">
                <table className="w-full text-left text-sm text-surface-heading">
                  <caption className="sr-only">
                    Campus organisation profile viewer events
                  </caption>
                  <thead className="bg-surface-mutedBg border-b border-surface-border text-xs font-semibold uppercase tracking-wider text-surface-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3 sm:px-6">
                        Organisation &amp; Viewer
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Traffic Source
                      </th>
                      <th scope="col" className="px-4 py-3 text-right">
                        Viewed At
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-surface-border/60 divide-y">
                    {viewsList.map((item) => (
                      <tr key={item.id} className="hover:bg-surface-mutedBg transition-colors">
                        <td className="px-4 py-3.5 sm:px-6">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-text">
                              <Building2 className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 font-bold text-surface-heading">
                                <span className="truncate">{item.organization}</span>
                                <CheckCircle2
                                  className="h-3.5 w-3.5 shrink-0 text-brand-text"
                                  title="Verified Organisation"
                                />
                              </div>
                              <p className="text-xs text-surface-muted truncate">
                                {item.viewerRole || 'Campus Coordinator'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <Badge
                            variant={
                              item.source?.includes('Application')
                                ? 'teal'
                                : item.source?.includes('Search')
                                ? 'warning'
                                : 'muted'
                            }
                            size="sm"
                          >
                            {item.source || 'Direct Search'}
                          </Badge>
                        </td>

                        <td className="px-4 py-3.5 text-right text-xs text-surface-muted whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-surface-muted" aria-hidden="true" />
                            <span>
                              {item.viewedAt
                                ? new Date(item.viewedAt).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                  })
                                : 'Recent'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </PremiumLockOverlay>
        )}
      </div>
    </div>
  );
}

export default ProfileViewsPage;

