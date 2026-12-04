import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card } from './Card.jsx';

/**
 * StatCard displays a key numerical metric using tabular numerals and trend signals.
 *
 * @param {Object} props
 * @param {string} props.label - Descriptive label for the metric.
 * @param {string | number} props.value - Metric value (rendered with tabular numerals).
 * @param {React.ReactNode} [props.icon] - Leading visual icon.
 * @param {{ value: string | number, isPositive?: boolean, label?: string }} [props.trend] - Trend data.
 * @param {'default' | 'ink'} [props.variant='default'] - Card surface variant.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function StatCard({
  label,
  value,
  icon,
  trend,
  variant = 'default',
  className = '',
  ...props
}) {
  return (
    <Card
      variant={variant}
      className={`flex flex-col justify-between ${className}`.trim()}
      {...props}
    >
      <div className="flex items-center justify-between">
        <span className="dark:text-teal-soft/80 text-xs font-semibold uppercase tracking-wider text-surface-muted">
          {label}
        </span>
        {icon && (
          <div
            className="bg-brand-soft dark:bg-teal-soft/10 flex h-9 w-9 items-center justify-center rounded-chip text-teal dark:text-teal-soft"
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-3xl font-bold tabular-nums tracking-tight text-ink dark:text-sand">
          {value}
        </span>
      </div>

      {trend && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs">
          {trend.isPositive ? (
            <span className="inline-flex items-center font-semibold text-[#15803d] dark:text-green-400">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>+{trend.value}</span>
            </span>
          ) : (
            <span className="inline-flex items-center font-semibold text-danger dark:text-red-400">
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>-{trend.value}</span>
            </span>
          )}
          {trend.label && (
            <span className="dark:text-sand/60 text-surface-muted">{trend.label}</span>
          )}
        </div>
      )}
    </Card>
  );
}

export default StatCard;
