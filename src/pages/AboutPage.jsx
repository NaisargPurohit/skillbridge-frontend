import React from 'react';
import { Link } from 'react-router-dom';
import { ECONOMY } from '../config/economy.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import {
  Compass,
  Coins,
  ShieldCheck,
  Award,
  Ban,
  Clock,
  ExternalLink,
  ArrowRight,
  FileQuestion,
} from 'lucide-react';

export function AboutPage() {
  const steps = [
    {
      step: '01',
      title: 'Explore & Match',
      desc: 'Browse fixed-scope tasks posted by verified campus organisations. Tasks list explicit deliverables, skill requirements, and estimated completion time.',
      icon: Compass,
      tag: 'Clarity First',
    },
    {
      step: '02',
      title: 'Apply & Stake',
      desc: `Apply with your verified skills. Paid-work tasks use a ${ECONOMY.PAID_WORK_CLAIM_STAKE}-coin stake to ensure serious commitment. Your stake is returned in full if you are not selected.`,
      icon: Coins,
      tag: `${ECONOMY.PAID_WORK_CLAIM_STAKE}-Coin Stake`,
    },
    {
      step: '03',
      title: 'Do the Work',
      desc: 'Complete the agreed deliverable. Hours are estimates from task cards. There is no scope creep and no timesheet clock-punching.',
      icon: Clock,
      tag: 'Bounded Scope',
    },
    {
      step: '04',
      title: 'Two-Way Blind Review',
      desc: `Submit your work. Both sides leave feedback without seeing the other's rating. Reviews reveal when both submit or after 7 days. Earn +${ECONOMY.TASK_COMPLETED_REWARD} coins on acceptance, plus +${ECONOMY.RATING_BONUS_REWARD} coins for a rating of 4 or higher.`,
      icon: ShieldCheck,
      tag: `+${ECONOMY.TASK_COMPLETED_REWARD} Coins`,
    },
    {
      step: '05',
      title: 'Build Your Impact Passport',
      desc: 'Accepted work is permanently verified by campus organisations. Your public Impact Passport displays real deliverables, estimated hours, and SDG impact.',
      icon: Award,
      tag: 'Verified Record',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-16 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="text-center space-y-4">
        <Badge variant="teal" size="sm" className="font-semibold uppercase tracking-wider">
          How SkillBridge Works
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-surface-heading sm:text-4xl lg:text-5xl">
          Skills meet real campus work.
        </h1>
        <p className="font-body mx-auto max-w-2xl text-base text-surface-muted leading-relaxed sm:text-lg">
          SkillBridge connects students with verified campus clubs, labs, and community partners.
          Complete real micro-tasks, earn virtual SkillCoins, and build a verified portfolio.
        </p>
      </section>

      {/* The 5 Steps */}
      <section aria-labelledby="workflow-heading" className="space-y-8">
        <div className="text-center sm:text-left">
          <h2 id="workflow-heading" className="font-display text-2xl font-bold text-surface-heading sm:text-3xl">
            The Five-Step Workflow
          </h2>
          <p className="mt-1 text-sm text-surface-muted">
            From discovering a task to verified graduation credentials.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="relative flex flex-col justify-between border-surface-border p-6 shadow-soft transition-all hover:border-teal/30"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-black text-brand-text">
                      {item.step}
                    </span>
                    <Badge variant="neutral" size="sm">
                      {item.tag}
                    </Badge>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-brand-soft text-brand-text">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-surface-heading">{item.title}</h3>
                  </div>
                  <p className="font-body mt-3 text-sm leading-relaxed text-surface-muted">
                    {item.desc}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* SkillCoins & Premium Fairness */}
      <section aria-labelledby="economy-heading" className="rounded-card border border-surface-border bg-surface-card p-6 sm:p-8 shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-surface-border pb-6">
          <div>
            <h2 id="economy-heading" className="font-display text-2xl font-bold text-surface-heading">
              SkillCoins &amp; Fair Access
            </h2>
            <p className="mt-1 text-sm text-surface-muted">
              Virtual recognition earned through effort, not wealth.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="amber" size="md" className="font-semibold">
              No Cash Value
            </Badge>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2 rounded-card bg-surface-mutedBg p-4 border border-surface-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-text">Signup Grant</span>
            <p className="font-display text-2xl font-bold text-surface-heading">
              {ECONOMY.INITIAL_WELCOME_COINS} SkillCoins
            </p>
            <p className="text-xs text-surface-muted leading-relaxed">
              Every student starts with {ECONOMY.INITIAL_WELCOME_COINS} coins to explore features and apply for tasks right away.
            </p>
          </div>

          <div className="space-y-2 rounded-card bg-surface-mutedBg p-4 border border-surface-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-text">Task Earnings</span>
            <p className="font-display text-2xl font-bold text-surface-heading">
              +{ECONOMY.TASK_COMPLETED_REWARD} to +{ECONOMY.TASK_COMPLETED_REWARD + ECONOMY.RATING_BONUS_REWARD} Coins
            </p>
            <p className="text-xs text-surface-muted leading-relaxed">
              Earn +{ECONOMY.TASK_COMPLETED_REWARD} coins on task acceptance. Get an additional +{ECONOMY.RATING_BONUS_REWARD} bonus for high ratings (4+ stars).
            </p>
          </div>

          <div className="space-y-2 rounded-card bg-surface-mutedBg p-4 border border-surface-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-text">Earned Premium</span>
            <p className="font-display text-2xl font-bold text-surface-heading">
              {ECONOMY.PREMIUM_7_DAYS_COST} / {ECONOMY.PREMIUM_30_DAYS_COST} Coins
            </p>
            <p className="text-xs text-surface-muted leading-relaxed">
              Unlock Premium for {ECONOMY.PREMIUM_7_DAYS_COST} coins (7 days) or {ECONOMY.PREMIUM_30_DAYS_COST} coins (30 days). Premium is earned with coins, never bought with money.
            </p>
          </div>
        </div>

        <div className="rounded-card bg-teal/5 p-4 text-xs text-surface-muted space-y-1 border border-surface-border">
          <p className="font-semibold text-brand-text">
            Plain language promise:
          </p>
          <p>
            SkillCoins have no cash value and cannot be bought. Premium features are unlocked
            strictly through campus contributions. Every student has equal access based on work, not wallets.
          </p>
        </div>
      </section>

      {/* What We Do Not Do */}
      <section aria-labelledby="limits-heading" className="space-y-6">
        <div>
          <h2 id="limits-heading" className="font-display text-2xl font-bold text-surface-heading">
            What SkillBridge Does Not Do
          </h2>
          <p className="mt-1 text-sm text-surface-muted">
            Clear boundaries protect student safety and platform simplicity.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex gap-4 rounded-card border border-surface-border bg-surface-card p-6 shadow-soft">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-danger/10 text-danger dark:text-red-400">
              <Ban className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-surface-heading">No Financial Payments</h3>
              <p className="text-sm text-surface-muted leading-relaxed">
                SkillBridge does not process payments, bank transfers, or cash payouts. All rewards are virtual
                SkillCoins. We never ask for credit cards or banking credentials.
              </p>
            </div>
          </div>

          <div className="flex gap-4 rounded-card border border-surface-border bg-surface-card p-6 shadow-soft">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-danger/10 text-danger dark:text-red-400">
              <ExternalLink className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-surface-heading">No Direct File Uploads</h3>
              <p className="text-sm text-surface-muted leading-relaxed">
                SkillBridge does not host file uploads. Students submit deliverables via external links
                (Google Drive, GitHub, Figma). You retain full ownership and access control of your files.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="flex flex-col sm:flex-row items-center justify-between gap-6 rounded-card border border-surface-border bg-brand-soft p-8">
        <div className="space-y-1 text-center sm:text-left">
          <h2 className="font-display text-xl font-bold text-surface-heading">
            Ready to explore verified campus tasks?
          </h2>
          <p className="text-sm text-surface-text">
            Find micro-work that matches your course skills today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/tasks">
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Explore Tasks
            </Button>
          </Link>
          <Link to="/faq">
            <Button variant="outline" leftIcon={<FileQuestion className="h-4 w-4" />}>
              Read FAQ
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
