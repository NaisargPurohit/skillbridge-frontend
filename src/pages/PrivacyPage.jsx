import React from 'react';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-12 px-4 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">Privacy Policy</h1>
      <p className="text-xs text-surface-muted">Last updated: October 2026</p>

      <div className="space-y-4 text-sm leading-relaxed text-surface-muted">
        <p>
          SkillBridge respects student privacy. We collect only the information necessary to verify
          campus affiliation and facilitate task assignments.
        </p>
        <h2 className="font-display text-lg font-bold text-ink">1. Secure Authentication &amp; Cookies</h2>
        <p>
          We use secure, HTTP-only authentication cookies. We never store authentication tokens,
          passwords, or sensitive session data in browser local storage.
        </p>
        <h2 className="font-display text-lg font-bold text-ink">2. Verifiable Credentials</h2>
        <p>
          Impact Passport details are shared publicly only when the account holder explicitly shares
          their personal passport link.
        </p>
      </div>
    </div>
  );
}

export default PrivacyPage;

