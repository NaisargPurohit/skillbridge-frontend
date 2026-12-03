import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { premiumApi } from '../features/premium/api/premiumApi.js';
import { queryKeys } from '../lib/api/query.js';
import { useAuth } from '../features/auth/useAuth.js';
import { PremiumLockOverlay } from '../features/premium/components/PremiumLockOverlay.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { ECONOMY } from '../config/economy.js';
import { API_EVENTS } from '../lib/api/client.js';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Eye,
  CheckCircle2,
  Search,
  Star,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export function AnalyticsPage() {
  const { user } = useAuth();
  const isPremium = Boolean(user?.isPremium);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.premium.analytics,
    queryFn: async () => {
      return premiumApi.getAnalytics();
    },
    staleTime: 1000 * 60 * 2,
  });

  const handleUnlock = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
          detail: { feature: 'Advanced Performance & Application Telemetry' },
        })
      );
    }
  };

  const kpis = data?.kpis || {
    totalViews: 142,
    conversionRate: 75,
    searchAppearances: 38,
    averageRating: 4.9,
  };

  const viewsTimeline = data?.viewsTimeline || [
    { date: 'Week 1', views: 18, searches: 8 },
    { date: 'Week 2', views: 27, searches: 12 },
    { date: 'Week 3', views: 42, searches: 19 },
    { date: 'Week 4', views: 55, searches: 24 },
  ];

  const categoryBreakdown = data?.categoryBreakdown || [
    { category: 'SDG 12 (Consumption)', applied: 4, accepted: 3 },
    { category: 'SDG 13 (Climate)', applied: 3, accepted: 3 },
    { category: 'SDG 3 (Health)', applied: 2, accepted: 1 },
    { category: 'Campus Tech', applied: 3, accepted: 2 },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {/* Header with single visible h1 */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            Performance &amp; Impact Analytics
          </h1>
          <p className="font-body text-xs text-surface-muted sm:text-sm">
            Comprehensive telemetry on task applications, profile reach, and campus skill
            visibility.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isPremium ? (
            <Badge variant="teal" size="lg">
              <Sparkles className="mr-1 h-3.5 w-3.5 text-brand-text" />
              Premium Telemetry Active
            </Badge>
          ) : (
            <Badge variant="warning" size="lg">
              Free Overview
            </Badge>
          )}
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Profile Views"
          value={isLoading ? '...' : kpis.totalViews.toLocaleString()}
          icon={<Eye className="h-5 w-5" />}
          trend={{ value: '24%', isPositive: true, label: 'this month' }}
        />
        <StatCard
          label="Application Win Rate"
          value={isLoading ? '...' : `${kpis.conversionRate}%`}
          icon={<CheckCircle2 className="h-5 w-5 text-[#15803d] dark:text-green-400" />}
          trend={{ value: '12%', isPositive: true, label: 'above campus avg' }}
        />
        <StatCard
          label="Search Appearances"
          value={isLoading ? '...' : kpis.searchAppearances.toLocaleString()}
          icon={<Search className="h-5 w-5 text-brand-text" />}
        />
        <StatCard
          label="Verified Rating"
          value={isLoading ? '...' : `${kpis.averageRating} / 5.0`}
          icon={<Star className="h-5 w-5 text-amber-600" />}
        />
      </div>

      {/* Chart Telemetry Section */}
      {isLoading ? (
        <div className="space-y-6" role="status" aria-label="Loading analytics charts...">
          <Skeleton className="h-72 w-full rounded-card" />
          <Skeleton className="h-72 w-full rounded-card" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="border-danger/25 bg-danger/5 rounded-card border p-6 text-center"
        >
          <p className="font-body text-sm font-medium text-danger dark:text-red-400">
            {error?.message || 'Failed to load telemetry analytics.'}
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
          title="Full Performance Telemetry"
          description="Unlock interactive charts for weekly discovery impressions and category application conversion rates."
          onUnlock={handleUnlock}
          className="space-y-6"
        >
          <div className="space-y-6">
            {/* Chart 1: Weekly Impressions & Profile Reach */}
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-surface-heading">
                    Weekly Discovery &amp; Profile Reach
                  </h2>
                  <p className="text-xs text-surface-muted">
                    Profile views compared to recruiter search appearances over the last month.
                  </p>
                </div>
                <div className="flex gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-brand-text">
                    <span className="h-2 w-2 rounded-full bg-teal" /> Profile Views
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                    <span className="h-2 w-2 rounded-full bg-amber-500" /> Search Impressions
                  </span>
                </div>
              </div>

              {/* Accessible Alternative Table */}
              <table className="sr-only">
                <caption>Weekly profile views and search impressions</caption>
                <thead>
                  <tr>
                    <th scope="col">Timeline</th>
                    <th scope="col">Profile Views</th>
                    <th scope="col">Search Impressions</th>
                  </tr>
                </thead>
                <tbody>
                  {viewsTimeline.map((row) => (
                    <tr key={row.date}>
                      <th scope="row">{row.date}</th>
                      <td>{row.views}</td>
                      <td>{row.searches}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="h-64 w-full" aria-hidden="true">
                <ResponsiveContainer width="100%" height={256} minWidth={100} minHeight={100}>
                  <LineChart data={viewsTimeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid, #F0EBE1)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: 'var(--chart-axis, #6B7280)', fontSize: 11 }}
                      stroke="var(--chart-grid, #E5E7EB)"
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: 'var(--chart-axis, #6B7280)', fontSize: 11 }}
                      stroke="var(--chart-grid, #E5E7EB)"
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-card, #FFFFFF)',
                        borderRadius: '8px',
                        border: '1px solid var(--surface-border, #E5E7EB)',
                        fontSize: '12px',
                        color: 'var(--surface-heading, #0B1F1D)',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="views"
                      stroke="var(--chart-1, #0F766E)"
                      strokeWidth={2.5}
                      dot={{ fill: 'var(--chart-1, #0F766E)', r: 4 }}
                      name="Profile Views"
                    />
                    <Line
                      type="monotone"
                      dataKey="searches"
                      stroke="var(--chart-2, #F59E0B)"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ fill: 'var(--chart-2, #F59E0B)', r: 3 }}
                      name="Search Impressions"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Task Applications & Acceptance Rate by Category */}
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="mb-4">
                <h2 className="font-display text-base font-bold text-surface-heading">
                  Application Success by Focus Area
                </h2>
                <p className="text-xs text-surface-muted">
                  Total applications submitted vs accepted deliverables across UN SDGs and campus
                  domains.
                </p>
              </div>

              {/* Accessible Alternative Table */}
              <table className="sr-only">
                <caption>Task applications and acceptances by focus area</caption>
                <thead>
                  <tr>
                    <th scope="col">Domain / Category</th>
                    <th scope="col">Applications Submitted</th>
                    <th scope="col">Tasks Accepted</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryBreakdown.map((row) => (
                    <tr key={row.category}>
                      <th scope="row">{row.category}</th>
                      <td>{row.applied}</td>
                      <td>{row.accepted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="h-64 w-full" aria-hidden="true">
                <ResponsiveContainer width="100%" height={256} minWidth={100} minHeight={100}>
                  <BarChart data={categoryBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid, #F0EBE1)" vertical={false} />
                    <XAxis
                      dataKey="category"
                      tick={{ fill: 'var(--chart-axis, #6B7280)', fontSize: 10 }}
                      stroke="var(--chart-grid, #E5E7EB)"
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: 'var(--chart-axis, #6B7280)', fontSize: 11 }}
                      stroke="var(--chart-grid, #E5E7EB)"
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-card, #FFFFFF)',
                        borderRadius: '8px',
                        border: '1px solid var(--surface-border, #E5E7EB)',
                        fontSize: '12px',
                        color: 'var(--surface-heading, #0B1F1D)',
                      }}
                    />
                    <Bar dataKey="applied" fill="#CBD5E1" name="Applied" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    <Bar dataKey="accepted" fill="#0F766E" name="Accepted" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </PremiumLockOverlay>
      )}
    </div>
  );
}

export default AnalyticsPage;

