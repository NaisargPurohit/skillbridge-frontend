import React from 'react';
import { Check } from 'lucide-react';

export function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-12 px-4 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-ink">Accessibility Statement</h1>
      <p className="text-xs text-surface-muted">Compliance Target: WCAG 2.2 AA</p>

      <div className="space-y-4 text-sm leading-relaxed text-surface-muted">
        <p>
          SkillBridge is committed to digital accessibility for students, campus partners, and
          faculty of all abilities. We continually measure and improve the user experience
          against the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA.
        </p>

        <h2 className="font-display text-lg font-bold text-ink">Accessibility Features</h2>
        <ul className="space-y-2">
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-leaf" />
            <span>Visible, high-contrast keyboard focus indicators across all interactive controls</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-leaf" />
            <span>Skip to main content navigation link on every screen</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-leaf" />
            <span>Screen-reader accessible semantic HTML and ARIA landmarks</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-4 w-4 text-leaf" />
            <span>Adherence to prefers-reduced-motion system preferences</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default AccessibilityPage;

