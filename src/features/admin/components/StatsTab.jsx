import React from 'react';
import { useAdminStats } from '../hooks/useAdminStats.js';
import { StatCard } from '../../../components/ui/StatCard.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Users, Building2, CheckSquare, Coins, ShieldCheck, Flag, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export function StatsTab() {
  const { metrics, tasksByStatus, isLoading, isError, error, refetch } = useAdminStats();

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading platform stats">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-card" />
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-card" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="border-danger/20 bg-danger/5 rounded-card border p-6 text-center"
      >
        <p className="font-body text-sm font-medium text-danger">
          {error?.message || 'Failed to load platform statistics.'}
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
    );
  }

  const formatCoins = (num) => {
    if (!num) return '0';
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return String(num);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg font-bold text-ink">Campus Network Overview</h2>
        <p className="font-body text-xs text-surface-muted">
          Real-time activity telemetry across student participation, verified organisations, and
          task distribution.
        </p>
      </div>

      {/* Numerical Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Students"
          value={metrics.totalStudents?.toLocaleString() || '0'}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Campus Organisations"
          value={metrics.totalOrganisations?.toLocaleString() || '0'}
          icon={<Building2 className="h-5 w-5" />}
        />
        <StatCard
          label="Active Tasks"
          value={metrics.activeTasks?.toLocaleString() || '0'}
          icon={<CheckSquare className="h-5 w-5" />}
        />
        <div className="relative">
          <StatCard
            label="Circulating Coins"
            value={formatCoins(metrics.circulatingCoins)}
            icon={<Coins className="h-5 w-5 text-amber" />}
          />
          <span className="mt-1.5 block px-1 text-xs font-medium text-ink/70">
            SkillCoins have no cash value.
          </span>
        </div>
        <StatCard
          label="Pending Verifications"
          value={metrics.pendingVerifications?.toLocaleString() || '0'}
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Resolved Reports"
          value={metrics.resolvedReports?.toLocaleString() || '0'}
          icon={<Flag className="h-5 w-5" />}
        />
      </div>

      {/* Small Bar Chart of Tasks by Status (Recharts) */}
      <div className="rounded-card border border-surface-border bg-white p-5 shadow-soft">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-ink">
            Task Volume by Lifecycle Status
          </h3>
          <p className="text-xs text-surface-muted">
            Aggregated distribution of campus micro-work projects across publication and review
            phases.
          </p>
        </div>

        {/* Accessible Screen Reader Table Alternative */}
        <table className="sr-only">
          <caption>Tasks by lifecycle status distribution</caption>
          <thead>
            <tr>
              <th scope="col">Status</th>
              <th scope="col">Count</th>
            </tr>
          </thead>
          <tbody>
            {tasksByStatus.map((row) => (
              <tr key={row.status}>
                <td>{row.status}</td>
                <td>{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Visual Bar Chart */}
        <div className="h-64 w-full" aria-hidden="true">
          <ResponsiveContainer width="100%" height={250} minWidth={100} minHeight={100}>
            <BarChart data={tasksByStatus} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis
                dataKey="status"
                tick={{ fontSize: 12, fill: '#4B5563' }}
                axisLine={{ stroke: '#D1D5DB' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: '#4B5563' }}
                axisLine={{ stroke: '#D1D5DB' }}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#FAF7F2' }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '8px',
                  border: '1px solid #E5E7EB',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  fontSize: '12px',
                  color: '#0B1F1D',
                }}
                formatter={(val) => [`${val} tasks`, 'Volume']}
              />
              <Bar dataKey="count" fill="#0F766E" radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
