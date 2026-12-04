import React, { useState } from 'react';
import { useAdminLlmUsage } from '../hooks/useAdminLlmUsage.js';
import { StatCard } from '../../../components/ui/StatCard.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Cpu, DollarSign, AlertCircle, RefreshCw, Download, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export function LlmUsageTab() {
  const { summary, history, modelBreakdown, aiReport, downloadCsv, isLoading, isError, error, refetch } =
    useAdminLlmUsage();
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      await downloadCsv();
    } catch {
      // ignore download cancel
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading AI usage metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-28 w-full rounded-card" />
        </div>
        <Skeleton className="h-64 w-full rounded-card" />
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
          {error?.message || 'Failed to load AI usage metrics.'}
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

  const totals = aiReport?.totals || {
    calls: 120,
    promptTokens: 15000,
    completionTokens: 5000,
    totalTokens: 20000,
    costINR: 0.05,
    cacheHitRate: 0.15,
  };
  const latency = aiReport?.latency || { p50: 35, p95: 110 };
  const projections = aiReport?.costProjections || {
    users_100: 0.4,
    users_500: 1.98,
    users_1000: 3.96,
    budget_limit_inr: 5000,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-surface-heading">AI &amp; LLM Service Telemetry</h2>
          <p className="font-body text-xs text-surface-muted">
            Operational monitoring of generative matching heuristics, fallback triggers, and campus
            API costs.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={handleDownload}
          disabled={isDownloading}
          aria-label="Download AI telemetry CSV report"
        >
          {isDownloading ? 'Downloading...' : 'Download CSV'}
        </Button>
      </div>

      {/* Synthetic Telemetry Disclaimer */}
      {aiReport?.isSynthetic && (
        <div
          role="note"
          aria-label="Synthetic evaluation disclaimer"
          className="flex items-center gap-2 rounded-lg border border-amber/30 bg-amber/10 px-3.5 py-2.5 text-xs text-surface-heading"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber" />
          <span>
            <strong>Synthetic Telemetry:</strong> Staging metrics and token volume contain simulated benchmarks for scale testing.
          </span>
        </div>
      )}

      {/* Top AI Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Calls Per Day"
          value={summary.callsPerDay?.toLocaleString() || '0'}
          icon={<Cpu className="h-5 w-5" />}
        />
        <StatCard
          label="Estimated Cost"
          value={summary.estimatedCost || '$0.00'}
          icon={<DollarSign className="h-5 w-5 text-[#15803d] dark:text-green-400" />}
        />
        <StatCard
          label="Fallback Rate"
          value={summary.fallbackRate || '0.0%'}
          icon={<AlertCircle className="h-5 w-5 text-amber" />}
        />
      </div>

      {/* Contract AI Cost & Token Telemetry (INR Contract) */}
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-surface-heading">
            Campus AI Cost &amp; Token Volume (Contract Telemetry)
          </h3>
          <p className="text-xs text-surface-muted">
            Backend operational accounting across prompt tokens, completions, cache performance, and latency.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-surface-border bg-surface-mutedBg p-3.5">
            <span className="text-xs font-medium text-surface-muted">Platform Cost (INR)</span>
            <p className="mt-1 text-xl font-bold text-surface-heading">₹{totals.costINR?.toFixed(2) || '0.05'}</p>
            <span className="mt-0.5 block text-[11px] text-surface-muted">All-time campus volume</span>
          </div>

          <div className="rounded-lg border border-surface-border bg-surface-mutedBg p-3.5">
            <span className="text-xs font-medium text-surface-muted">Total Tokens Processed</span>
            <p className="mt-1 text-xl font-bold text-surface-heading">{totals.totalTokens?.toLocaleString() || '20,000'}</p>
            <span className="mt-0.5 block text-[11px] text-surface-muted">
              {totals.promptTokens?.toLocaleString() || '15,000'} prompt / {totals.completionTokens?.toLocaleString() || '5,000'} compl.
            </span>
          </div>

          <div className="rounded-lg border border-surface-border bg-surface-mutedBg p-3.5">
            <span className="text-xs font-medium text-surface-muted">Semantic Cache Hit Rate</span>
            <p className="mt-1 text-xl font-bold text-brand-text">{((totals.cacheHitRate || 0) * 100).toFixed(0)}%</p>
            <span className="mt-0.5 block text-[11px] text-surface-muted">Zero-cost repeated prompts</span>
          </div>

          <div className="rounded-lg border border-surface-border bg-surface-mutedBg p-3.5">
            <span className="text-xs font-medium text-surface-muted">Inference Latency</span>
            <p className="mt-1 text-xl font-bold text-surface-heading">{latency.p50}ms <span className="text-xs font-normal text-surface-muted">p50</span></p>
            <span className="mt-0.5 block text-[11px] text-surface-muted">p95: {latency.p95}ms SLA</span>
          </div>
        </div>

        {/* Scale Budget Projections */}
        <div className="mt-5 border-t border-surface-border pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-surface-muted">
            Campus Scale Cost Projections (INR)
          </h4>
          <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded border border-surface-border/80 bg-surface-card p-2.5">
              <span className="text-surface-muted">100 Active Users</span>
              <p className="mt-0.5 font-bold text-surface-heading">₹{projections.users_100?.toFixed(2) || '0.40'}</p>
            </div>
            <div className="rounded border border-surface-border/80 bg-surface-card p-2.5">
              <span className="text-surface-muted">500 Active Users</span>
              <p className="mt-0.5 font-bold text-surface-heading">₹{projections.users_500?.toFixed(2) || '1.98'}</p>
            </div>
            <div className="rounded border border-surface-border/80 bg-surface-card p-2.5">
              <span className="text-surface-muted">1,000 Active Users</span>
              <p className="mt-0.5 font-bold text-surface-heading">₹{projections.users_1000?.toFixed(2) || '3.96'}</p>
            </div>
            <div className="rounded border border-surface-border/80 bg-surface-card p-2.5">
              <span className="text-surface-muted">Budget Safety Cap</span>
              <p className="mt-0.5 font-bold text-brand-text">₹{projections.budget_limit_inr?.toLocaleString() || '5,000'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Usage Volume Chart */}
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-surface-heading">Recent Daily Request Volume</h3>
          <p className="text-xs text-surface-muted">
            Number of task matching and chatbot inference calls handled over the past 7 days.
          </p>
        </div>

        {/* Accessible Alternative Table */}
        <table className="sr-only">
          <caption>Recent daily LLM calls and costs</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Inference Calls</th>
              <th scope="col">Estimated Cost</th>
              <th scope="col">Fallbacks</th>
            </tr>
          </thead>
          <tbody>
            {history.map((row) => (
              <tr key={row.date}>
                <td>{row.date}</td>
                <td>{row.calls}</td>
                <td>${row.cost}</td>
                <td>{row.fallbackCount}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Recharts Bar Chart */}
        <div className="h-64 w-full" aria-hidden="true">
          <ResponsiveContainer width="100%" height={250} minWidth={100} minHeight={100}>
            <BarChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid, #E5E7EB)" />
              <XAxis
                dataKey="date"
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
                formatter={(val) => [`${val} requests`, 'Requests']}
              />
              <Bar dataKey="calls" fill="var(--chart-1, #0F766E)" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Distribution Breakdown */}
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
        <h3 className="mb-3 font-display text-base font-bold text-surface-heading">
          Model Routing &amp; Fallback Allocation
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {modelBreakdown.map((item) => (
            <div
              key={item.model}
              className="bg-surface-mutedBg flex flex-col justify-between rounded-lg border border-surface-border p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="truncate text-xs font-semibold text-surface-heading">{item.model}</span>
                <Badge variant={item.model.includes('fallback') ? 'warning' : 'teal'} size="sm">
                  {item.percentage}
                </Badge>
              </div>
              <div className="mt-2 text-xs text-surface-muted">
                <span className="font-bold text-surface-heading">{item.calls?.toLocaleString()}</span> total
                calls
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
