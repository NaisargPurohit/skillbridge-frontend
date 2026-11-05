import React from 'react';
import { useAdminLlmUsage } from '../hooks/useAdminLlmUsage.js';
import { StatCard } from '../../../components/ui/StatCard.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Cpu, DollarSign, AlertCircle, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export function LlmUsageTab() {
  const { summary, history, modelBreakdown, isLoading, isError, error, refetch } =
    useAdminLlmUsage();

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
        <p className="font-body text-sm font-medium text-danger">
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg font-bold text-ink">AI &amp; LLM Service Telemetry</h2>
        <p className="font-body text-xs text-surface-muted">
          Operational monitoring of generative matching heuristics, fallback triggers, and campus
          API costs.
        </p>
      </div>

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
          icon={<DollarSign className="h-5 w-5 text-leaf" />}
        />
        <StatCard
          label="Fallback Rate"
          value={summary.fallbackRate || '0.0%'}
          icon={<AlertCircle className="h-5 w-5 text-amber" />}
        />
      </div>

      {/* 7-Day Usage Volume Chart */}
      <div className="rounded-card border border-surface-border bg-white p-5 shadow-soft">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-ink">Recent Daily Request Volume</h3>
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
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis
                dataKey="date"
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
                formatter={(val) => [`${val} requests`, 'Requests']}
              />
              <Bar dataKey="calls" fill="#0F766E" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Distribution Breakdown */}
      <div className="rounded-card border border-surface-border bg-white p-5 shadow-soft">
        <h3 className="mb-3 font-display text-base font-bold text-ink">
          Model Routing &amp; Fallback Allocation
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {modelBreakdown.map((item) => (
            <div
              key={item.model}
              className="bg-sand/40 flex flex-col justify-between rounded-lg border border-surface-border p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="truncate text-xs font-semibold text-ink">{item.model}</span>
                <Badge variant={item.model.includes('fallback') ? 'warning' : 'teal'} size="sm">
                  {item.percentage}
                </Badge>
              </div>
              <div className="mt-2 text-xs text-surface-muted">
                <span className="font-bold text-ink">{item.calls?.toLocaleString()}</span> total
                calls
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
