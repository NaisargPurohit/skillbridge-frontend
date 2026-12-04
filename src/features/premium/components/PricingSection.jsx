// Ported from VengeanceUI pricing-section
// Source: https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/pricing-section.json

import React, { useState, useRef, useId, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Sparkles, Star, Coins, Tag } from 'lucide-react';

const DURATION_OPTIONS = ['7d', '30d'];
const SNAPPY = { type: 'spring', stiffness: 520, damping: 38, mass: 0.7 };
const EASE_OUT = [0.22, 1, 0.36, 1];

const RING_MASK = {
  padding: 1,
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  maskComposite: 'exclude',
};

/**
 * DurationToggle renders an accessible radiogroup pill with sliding highlight.
 */
function DurationToggle({ value, onChange, labels, discountLabel }) {
  const pillId = useId();
  const refs = useRef({ '7d': null, '30d': null });

  const onKeyDown = (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = DURATION_OPTIONS.indexOf(value);
    const next =
      event.key === 'Home'
        ? DURATION_OPTIONS[0]
        : event.key === 'End'
          ? DURATION_OPTIONS[DURATION_OPTIONS.length - 1]
          : DURATION_OPTIONS[
              (index + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) + DURATION_OPTIONS.length) %
                DURATION_OPTIONS.length
            ];
    onChange(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Pass duration"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      className="mt-6 inline-flex items-center rounded-full border border-surface-border bg-surface-mutedBg p-[3px] shadow-soft"
    >
      {DURATION_OPTIONS.map((cycle) => {
        const active = cycle === value;
        return (
          <button
            key={cycle}
            ref={(node) => {
              refs.current[cycle] = node;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-testid={`duration-toggle-${cycle}`}
            onClick={() => onChange(cycle)}
            className={`relative inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-semibold outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-teal ${
              active
                ? 'text-surface-heading'
                : 'text-surface-muted hover:text-surface-heading'
            }`}
          >
            {active && (
              <motion.span
                layoutId={pillId}
                transition={SNAPPY}
                className="absolute inset-0 rounded-full border border-surface-border bg-surface-card shadow-soft"
              />
            )}
            <span className="relative">{labels[cycle]}</span>
            {cycle === '30d' && discountLabel && (
              <span className="relative rounded-full bg-teal-soft px-1.5 py-0.5 text-[10px] font-bold text-[#0b5c55] dark:bg-teal/25 dark:text-teal-soft">
                {discountLabel}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function PriceDisplay({ amount, duration, periodLabel }) {
  const direction = duration === '30d' ? 1 : -1;

  return (
    <p className="mt-5 flex h-11 items-baseline gap-1.5 text-surface-heading">
      <span className="relative inline-flex overflow-hidden font-display text-4xl font-extrabold leading-none tracking-tight tabular-nums">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.span
            key={amount}
            custom={direction}
            variants={{
              enter: (d) => ({ y: `${d * 55}%`, opacity: 0 }),
              center: { y: '0%', opacity: 1 },
              exit: (d) => ({ y: `${d * -55}%`, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="inline-block"
            data-testid="pricing-amount"
          >
            {amount}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="text-base font-bold text-amber-800 dark:text-amber-300">SC</span>
      {periodLabel && (
        <span className="text-xs font-medium text-surface-muted">{periodLabel}</span>
      )}
    </p>
  );
}

function PlanCta({ cta }) {
  const baseClass =
    'mt-7 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card';

  const styleClass = cta.disabled
    ? 'cursor-not-allowed border border-surface-border bg-surface-mutedBg text-surface-muted'
    : cta.featured
      ? 'bg-teal text-white shadow-soft hover:bg-teal/90 active:scale-[0.98]'
      : 'border border-surface-border bg-surface-mutedBg text-surface-heading hover:border-teal/50 hover:bg-surface-card active:scale-[0.98]';

  if (cta.href && !cta.disabled) {
    return (
      <Link to={cta.href} data-testid={cta.testId} className={`${baseClass} ${styleClass}`}>
        {cta.label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={cta.disabled}
      onClick={cta.onClick}
      data-testid={cta.testId}
      className={`${baseClass} ${styleClass}`}
    >
      {cta.featured && !cta.disabled && <Coins className="h-4 w-4 text-amber-200" aria-hidden="true" />}
      <span>{cta.label}</span>
    </button>
  );
}

function PricingCard({ plan, index, duration, featuresLabel }) {
  const accent = plan.accent ?? '#0f766e';
  const amount = typeof plan.price === 'object' ? plan.price[duration] : plan.price;
  const periodLabel =
    typeof plan.periodLabel === 'object' ? plan.periodLabel[duration] : plan.periodLabel;

  const onPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.06 * index }}
      onPointerMove={onPointerMove}
      style={{ '--accent': accent }}
      data-testid={`pricing-card-${plan.id}`}
      className={`group/card relative isolate flex flex-col overflow-hidden rounded-3xl border p-6 sm:p-7 bg-surface-card text-surface-text shadow-soft ${
        plan.featured ? 'border-teal/40 shadow-soft-lg' : 'border-surface-border'
      }`}
    >
      {/* Subtle accent wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-40 dark:opacity-50"
        style={{
          background:
            'radial-gradient(85% 120px at 16% 0%, color-mix(in oklab, var(--accent) 18%, transparent) 0%, transparent 100%)',
        }}
      />

      {/* Cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          background:
            'radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 0%), color-mix(in oklab, var(--accent) 10%, transparent), transparent 70%)',
        }}
      />

      {/* Gradient hairline border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-80 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          ...RING_MASK,
          background:
            'radial-gradient(60% 38% at 0% 0%, color-mix(in oklab, var(--accent) 55%, transparent) 0%, transparent 100%)',
        }}
      />

      <div className="flex h-6 items-center justify-between">
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-teal/15 text-brand-text"
        >
          <Sparkles className="h-3.5 w-3.5" />
        </span>

        {plan.badge && (
          <span className="inline-flex h-6 items-center gap-1 rounded-full border border-amber/40 bg-amber/15 px-2.5 text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200">
            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
            {plan.badge}
          </span>
        )}
      </div>

      <h2 className="mt-5 font-display text-xl font-bold text-surface-heading">{plan.name}</h2>

      <PriceDisplay amount={amount} duration={duration} periodLabel={periodLabel} />

      <p className="mt-3 min-h-[2.75rem] text-sm leading-relaxed text-surface-muted">
        {plan.description}
      </p>

      <PlanCta cta={plan.cta} />

      {plan.ctaHint && (
        <div className="mt-2.5 text-center text-xs text-surface-muted">{plan.ctaHint}</div>
      )}

      <div className="mt-7 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-surface-border" />
        <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-surface-muted">
          {featuresLabel}
        </span>
        <span className="h-px flex-1 bg-surface-border" />
      </div>

      <ul className="mt-6 space-y-3.5" aria-label={`${plan.name} features`}>
        {plan.features.map(({ label, icon }) => (
          <li
            key={label}
            className="flex items-start gap-3 text-sm leading-5 text-surface-text"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center text-brand-text"
            >
              {icon ?? <Sparkles className="h-4 w-4" />}
            </span>
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

/**
 * PricingSection renders the SkillBridge 2-card Free vs Premium virtual SkillCoin pricing grid.
 */
export function PricingSection({
  badge = 'Virtual SkillCoins',
  title = 'SkillBridge Premium',
  description,
  plans = [],
  duration,
  defaultDuration = '30d',
  onDurationChange,
  durationLabels = { '7d': '7 days', '30d': '30 days' },
  discountLabel,
  featuresLabel = 'Included features',
  footnote = 'SkillCoins are virtual points, not money.',
  liveAnnouncement,
  className = '',
}) {
  const [internalDuration, setInternalDuration] = useState(defaultDuration);
  const activeDuration = duration ?? internalDuration;

  const setDuration = useCallback(
    (next) => {
      if (duration === undefined) setInternalDuration(next);
      onDurationChange?.(next);
    },
    [duration, onDurationChange]
  );

  return (
    <MotionConfig reducedMotion="user">
      <section className={`relative isolate w-full py-4 sm:py-6 ${className}`.trim()}>
        <div className="mx-auto flex max-w-4xl flex-col items-center">
          <motion.header
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="flex flex-col items-center text-center"
          >
            {badge && (
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-surface-border bg-surface-card px-3 text-[11px] font-semibold uppercase tracking-wider text-surface-muted shadow-soft">
                <Tag className="h-3 w-3 text-brand-text" aria-hidden="true" />
                {badge}
              </span>
            )}
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-surface-heading sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            {description && (
              <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-surface-muted">
                {description}
              </p>
            )}
          </motion.header>

          <DurationToggle
            value={activeDuration}
            onChange={setDuration}
            labels={durationLabels}
            discountLabel={discountLabel}
          />

          {/* Polite live announcement when duration / price changes */}
          <p className="sr-only" aria-live="polite" data-testid="pricing-live-announcement">
            {liveAnnouncement}
          </p>

          <div className="mt-9 grid w-full grid-cols-1 items-stretch gap-6 md:grid-cols-2">
            {plans.map((plan, index) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                index={index}
                duration={activeDuration}
                featuresLabel={featuresLabel}
              />
            ))}
          </div>

          {footnote && (
            <p className="mt-8 text-center text-xs sm:text-sm font-medium text-surface-muted">
              {footnote}
            </p>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}

export default PricingSection;
