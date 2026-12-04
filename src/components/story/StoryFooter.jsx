import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { FooterParticleWordmark } from './FooterParticleWordmark.jsx';

/**
 * StoryFooter component.
 *
 * Normal page footer displayed after the pinned story scenes:
 * - Brand logo and theme-appropriate small bridge motif.
 * - Short mission line connecting academic learning to verified campus execution.
 * - Institutional note: 'SkillBridge is a student project at BMS College of Engineering'.
 * - Navigation links to About, FAQ, Terms, Privacy, Accessibility, and Contact (no dead '#' links).
 * - Clear disclaimer that SkillCoins have no cash value.
 * - Mobile safe padding (pr-14) preventing overlap with the fixed 44px right progress rail.
 */
export function StoryFooter({ className = '' }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      data-testid="story-footer"
      role="contentinfo"
      className={`story-footer relative z-10 border-t border-surface-border bg-surface-page text-surface-heading pl-4 pr-14 py-10 sm:px-6 sm:py-12 lg:px-8 ${className}`.trim()}
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row md:items-start">
          {/* 1. Brand Identity & Bridge Motif */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-sm">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-surface-heading">
                <div className="flex h-8 w-8 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="font-display text-xl font-bold tracking-tight text-surface-heading">
                  SkillBridge
                </span>
              </div>

              {/* Small Decorative Bridge Motif */}
              <svg
                data-testid="footer-bridge-motif"
                className="h-5 w-14 text-brand-text"
                viewBox="0 0 64 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 4 20 Q 32 6 60 20"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 4 22 Q 32 14 60 22"
                  stroke="var(--surface-heading, #0B1F1D)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <line x1="20" y1="12" x2="20" y2="21" stroke="currentColor" strokeWidth="1" />
                <line x1="32" y1="9" x2="32" y2="21" stroke="currentColor" strokeWidth="1" />
                <line x1="44" y1="12" x2="44" y2="21" stroke="currentColor" strokeWidth="1" />
              </svg>
            </div>

            {/* Mission Line */}
            <p className="font-body mt-2.5 text-xs text-surface-muted leading-relaxed">
              Connecting students to verified campus micro-tasks, virtual SkillCoins, and a verified Impact Passport.
            </p>

            {/* Institutional Student Project Note */}
            <p
              data-testid="footer-institution-note"
              className="font-body mt-2 text-[11px] font-semibold text-brand-text"
            >
              SkillBridge is a student project at BMS College of Engineering
            </p>
          </div>

          {/* 2. Platform Navigation Links */}
          <div className="flex flex-col items-center md:items-end">
            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-semibold text-surface-text"
            >
              <Link to="/about" className="transition-colors hover:text-brand-text focus-visible:outline-none focus-visible:underline">
                About
              </Link>
              <Link to="/faq" className="transition-colors hover:text-brand-text focus-visible:outline-none focus-visible:underline">
                FAQ
              </Link>
              <Link to="/terms" className="transition-colors hover:text-brand-text focus-visible:outline-none focus-visible:underline">
                Terms
              </Link>
              <Link to="/privacy" className="transition-colors hover:text-brand-text focus-visible:outline-none focus-visible:underline">
                Privacy
              </Link>
              <Link to="/accessibility" className="transition-colors hover:text-brand-text focus-visible:outline-none focus-visible:underline">
                Accessibility
              </Link>
              <Link to="/contact" className="transition-colors hover:text-brand-text focus-visible:outline-none focus-visible:underline">
                Contact
              </Link>
            </nav>

            <div className="mt-4 flex items-center gap-1.5 text-[11px] text-surface-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
              <span>Verified micro-work for campus and community organisations.</span>
            </div>
          </div>
        </div>

        {/* 3. Bottom Legal & Cash Value Disclaimer */}
        <div className="mt-8 border-t border-surface-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left text-[11px] text-surface-muted font-medium">
          <div>
            &copy; {currentYear} SkillBridge. All rights reserved.
          </div>
          <div>
            SkillCoins are educational points with no cash value and cannot be bought or sold.
          </div>
        </div>

        {/* 4. Interactive Particle Text Wordmark (Landing Footer Only) */}
        <FooterParticleWordmark />
      </div>
    </footer>
  );
}

export default StoryFooter;
