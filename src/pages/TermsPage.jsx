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
        <h2 className="font-display text-lg font-bold text-ink">1. Nature of Virtual Currency</h2>
        <p>
          SkillCoins are virtual campus credits awarded for educational and experiential
          engagement. SkillCoins hold no monetary value, cannot be redeemed for legal currency, and
          are non-transferable outside approved campus redemption programs.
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

