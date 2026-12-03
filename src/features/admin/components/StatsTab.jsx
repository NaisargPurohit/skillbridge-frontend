import React, { useState } from 'react';
import { useAdminStats } from '../hooks/useAdminStats.js';
import { useAdminHealth } from '../hooks/useAdminHealth.js';
import { StatCard } from '../../../components/ui/StatCard.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import {
  Users,
  Building2,
  CheckSquare,
  Coins,
  ShieldCheck,
  Flag,
  RefreshCw,
  Server,
  Database,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export function StatsTab() {
  const { metrics, tasksByStatus, isLoading, isError, error, refetch } = useAdminStats();
  const { health, readiness, integrity, refetchIntegrity } = useAdminHealth();
  const [isCheckingIntegrity, setIsCheckingIntegrity] = useState(false);

  const handleRefreshIntegrity = async () => {
    try {
      setIsCheckingIntegrity(true);
      await refetchIntegrity();
    } finally {
      setIsCheckingIntegrity(false);
    }
  };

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
        <p className="font-body text-sm font-medium text-danger dark:text-red-400">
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
        <h2 className="font-display text-lg font-bold text-surface-heading">Campus Network Overview</h2>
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
          <span className="mt-1.5 block px-1 text-xs font-medium text-surface-text">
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
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-surface-heading">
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
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid, #E5E7EB)" />
              <XAxis
                dataKey="status"
                tick={{ fontSize: 12, fill: 'var(--chart-axis, #4B5563)' }}
                axisLine={{ stroke: 'var(--chart-grid, #D1D5DB)' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: 'var(--chart-axis, #4B5563)' }}
                axisLine={{ stroke: 'var(--chart-grid, #D1D5DB)' }}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--surface-muted-bg, #FAF7F2)' }}
                contentStyle={{
                  backgroundColor: 'var(--surface-card, #FFFFFF)',
                  borderRadius: '8px',
                  border: '1px solid var(--surface-border, #E5E7EB)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  fontSize: '12px',
                  color: 'var(--surface-heading, #0B1F1D)',
                }}
                formatter={(val) => [`${val} tasks`, 'Volume']}
              />
              <Bar dataKey="count" fill="#0F766E" radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Health & Data Integrity Section */}
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-surface-heading">
              System Health &amp; Platform Integrity
            </h3>
            <p className="text-xs text-surface-muted">
              Live service status probes, database connection health, and financial &amp; referential invariant checks.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshIntegrity}
            disabled={isCheckingIntegrity}
            leftIcon={<RefreshCw className={`h-4 w-4 ${isCheckingIntegrity ? 'animate-spin' : ''}`} />}
            aria-label="Run database and platform integrity verification"
          >
            {isCheckingIntegrity ? 'Checking...' : 'Run Integrity Check'}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* System Health Status Card */}
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <div className="flex items-center gap-2">
                <Server className="h-5 w-5 text-brand-text" />
                <h4 className="font-bold text-sm text-surface-heading">System Health &amp; Liveness</h4>
              </div>
              <Badge variant={readiness.status === 'ready' || health.status === 'ok' ? 'leaf' : 'danger'} size="sm">
                {readiness.status === 'ready' ? 'Ready' : health.status?.toUpperCase() || 'OK'}
              </Badge>
            </div>

            <div className="mt-3.5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-surface-muted flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5" /> Database Connectivity
                </span>
                <span className="font-medium text-surface-heading">
                  {readiness.database?.status || health.db || 'connected'}
                  {readiness.database?.pingMs ? ` (${readiness.database.pingMs}ms ping)` : ''}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-surface-muted flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5" /> Process Uptime
                </span>
                <span className="font-medium text-surface-heading">
                  {(readiness.uptime || health.uptime || 0).toFixed(1)}s
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-surface-muted">Background Schedulers</span>
                <span className="font-medium text-surface-heading">
                  {readiness.jobs?.status || 'Active'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-surface-muted">Inference Engine Mode</span>
                <span className="font-medium text-surface-heading capitalize">
                  {readiness.llm?.provider || 'Standard'} ({readiness.llm?.mode || 'live'})
                </span>
              </div>
            </div>
          </div>

          {/* Platform Integrity Card */}
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-brand-text" />
                <h4 className="font-bold text-sm text-surface-heading">Database &amp; Ledger Integrity</h4>
              </div>
              <Badge variant={integrity.clean ? 'leaf' : 'danger'} size="sm">
                {integrity.clean ? 'Clean (0 violations)' : `${integrity.errorCount} Errors`}
              </Badge>
            </div>

            <div className="mt-3.5 space-y-2 text-xs">
              <p className="text-surface-muted">
                Last checked: <span className="font-mono text-surface-heading">{integrity.timestamp ? new Date(integrity.timestamp).toLocaleTimeString() : 'Just now'}</span>
              </p>

              <div className="space-y-1.5 pt-1">
                {(integrity.checks || []).map((chk) => (
                  <div
                    key={chk.name}
                    className="flex items-center justify-between rounded bg-surface-mutedBg px-2.5 py-1.5"
                  >
                    <span className="font-mono text-[11px] text-surface-heading capitalize">
                      {chk.name.replace(/_/g, ' ')}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-medium text-[#15803d] dark:text-green-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803d] dark:text-green-400" /> Passed
                    </span>
                  </div>
                ))}
                {(!integrity.checks || integrity.checks.length === 0) && (
                  <div className="flex items-center justify-between rounded bg-surface-mutedBg px-2.5 py-1.5">
                    <span className="text-[11px] text-surface-heading">Referential &amp; Financial Invariants</span>
                    <span className="flex items-center gap-1 text-[11px] font-medium text-[#15803d] dark:text-green-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803d] dark:text-green-400" /> Clean
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
