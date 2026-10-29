import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { ArrowRight, Sparkles, ShieldCheck, Award, Leaf } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="space-y-16 py-12 sm:py-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-chip border border-teal/20 bg-teal-soft/60 px-3.5 py-1 text-xs font-semibold text-teal shadow-soft">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Campus Micro-Work Platform</span>
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">
          The bridge between <span className="text-teal">skills</span> and{' '}
          <span className="text-ink">real work</span>.
        </h1>

        <p className="font-body mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-surface-muted">
          Complete fixed-scope micro-tasks for verified campus and community organisations. Earn
          virtual SkillCoins, build an authentic Impact Passport, and prove what you can do.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/register">
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Get Started with 100 Coins
            </Button>
          </Link>
          <Link to="/tasks">
            <Button variant="outline" size="lg">
              Explore Available Tasks
            </Button>
          </Link>
        </div>

        <div className="mt-12 flex items-center justify-center gap-6 text-sm text-surface-muted">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-teal" />
            <span>Verified Campus Orgs</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CoinChip amount={100} size="sm" />
            <span>Virtual SkillCoins</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="h-4 w-4 text-amber" />
            <span>Verifiable Passport</span>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
            <div className="bg-teal-soft mb-4 flex h-12 w-12 items-center justify-center rounded-chip text-teal">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Fixed-Scope Tasks</h3>
            <p className="mt-2 text-sm leading-relaxed text-surface-muted">
              No endless freelance gigs. Tasks are bounded (2 to 5 hours) with clear deliverables
              and honest expectations.
            </p>
          </div>

          <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
            <div className="bg-amber/15 mb-4 flex h-12 w-12 items-center justify-center rounded-chip text-[#B45309]">
              <CoinChip amount={20} size="sm" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Earn SkillCoins</h3>
            <p className="mt-2 text-sm leading-relaxed text-surface-muted">
              Virtual tokens with no cash value. Earn +20 coins per accepted task, spent only on
              premium features and a 30-coin paid-task stake.
            </p>
          </div>

          <div className="rounded-card border border-leaf/20 bg-white p-6 shadow-soft">
            <div className="bg-leaf/15 mb-4 flex h-12 w-12 items-center justify-center rounded-chip text-leaf">
              <Leaf className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Green Tasks</h3>
            <p className="mt-2 text-sm leading-relaxed text-surface-muted">
              Special sustainability micro-work for campus environmental initiatives. Keep our
              campuses green while learning.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;

