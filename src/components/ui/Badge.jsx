import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';

const VARIANTS = {
  default: {
    classes: 'bg-surface-border/60 text-surface-text border-surface-border',
    icon: null,
    prefix: '',
  },
  teal: {
    classes: 'bg-brand-soft text-[#0B5C55] dark:text-teal-soft border-teal/30 dark:border-teal-soft/25 font-semibold',
    icon: null,
    prefix: '',
  },
  success: {
    classes: 'bg-leaf/15 text-[#15803d] dark:text-green-300 border-leaf/30',
    icon: CheckCircle2,
    prefix: 'Success: ',
  },
  warning: {
    classes: 'bg-amber/15 text-[#92400E] dark:text-[#FCD34D] border-amber/30 dark:text-[#FCD34D]',
    icon: AlertTriangle,
    prefix: 'Warning: ',
  },
  amber: {
    classes: 'bg-amber/15 text-[#92400E] dark:text-[#FCD34D] border-amber/30 dark:text-[#FCD34D]',
    icon: AlertTriangle,
    prefix: 'Warning: ',
  },
  danger: {
    classes: 'bg-danger/15 text-danger dark:text-red-400 dark:text-red-300 border-danger/30',
    icon: AlertCircle,
    prefix: 'Alert: ',
  },
  info: {
    classes: 'bg-brand-soft text-[#0B5C55] dark:text-teal-soft border-teal/30 dark:border-teal-soft/25',
    icon: Info,
    prefix: 'Note: ',
  },
};

/**
 * Badge provides a compact status indicator ensuring color is never the only signal.
 *
 * @param {Object} props
 * @param {'default' | 'teal' | 'success' | 'warning' | 'danger' | 'info'} [props.variant='default'] - Status semantic variant.
 * @param {boolean} [props.showIcon=true] - Display semantic icon alongside text.
 * @param {React.ReactNode} props.children - Badge text.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function Badge({
  variant = 'default',
  showIcon = true,
  children,
  className = '',
  ...props
}) {
  const config = VARIANTS[variant] || VARIANTS.default;
  const IconComponent = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-chip border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${config.classes} ${className}`.trim()}
      {...props}
    >
      {showIcon && IconComponent && (
        <IconComponent className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
