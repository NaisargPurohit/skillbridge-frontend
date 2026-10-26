import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { PremiumBadge } from '../components/ui/PremiumBadge.jsx';
import { ArrowRight } from 'lucide-react';

export function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="border-teal/20 max-w-lg rounded-card border bg-white p-8 shadow-soft">
        <div className="mb-4 flex items-center justify-center gap-3">
          <CoinChip amount={100} />
          <PremiumBadge size="sm" />
        </div>

        <h1 className="mb-3 font-display text-3xl font-bold tracking-tight text-ink">
          SkillBridge
        </h1>

        <p className="font-body text-base leading-relaxed text-surface-muted">
          Campus micro-work platform connecting students to verified micro-tasks, virtual
          SkillCoins, and an Impact Passport.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Link to="/dev/ui">
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Open /dev/ui Component Showcase
            </Button>
          </Link>

          <span className="inline-flex items-center gap-2 rounded-chip bg-teal-soft px-3.5 py-1 text-xs font-semibold text-teal">
            Design System & Base Components (F1)
          </span>
        </div>
      </div>
    </main>
  );
}

export default App;
