import React from 'react';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-12 px-4 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">Terms of Service</h1>
      <p className="text-xs text-surface-muted">Last updated: October 2026</p>

      <div className="space-y-4 text-sm leading-relaxed text-surface-muted">
        <p>
          Welcome to SkillBridge. By accessing or using our platform, you agree to comply with our
          campus honor code and community standards.
        </p>
        <h2 className="font-display text-lg font-bold text-ink">1. Nature of Virtual Tokens</h2>
        <p>
          SkillCoins are virtual campus recognition tokens awarded for completed micro-tasks.
          SkillCoins hold no monetary or cash value, cannot be exchanged for cash, and are only
          spent on premium features and a 30-coin paid-task stake.
        </p>
        <h2 className="font-display text-lg font-bold text-ink">2. Deliverables &amp; Integrity</h2>
        <p>
          Students agree to submit original work completed personally. Submissions found to be
          plagiarised or generated contrary to task guidelines are subject to disciplinary review and
          forfeiture of coins.
        </p>
      </div>
    </div>
  );
}

export default TermsPage;

