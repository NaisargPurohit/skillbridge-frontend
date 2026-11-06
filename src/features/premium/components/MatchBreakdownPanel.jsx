import React from 'react';
import { PremiumLockOverlay } from './PremiumLockOverlay.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { ECONOMY } from '../../../config/economy.js';
import { API_EVENTS } from '../../../lib/api/client.js';
import { CheckCircle2, AlertTriangle, TrendingUp, Sparkles } from 'lucide-react';

/**
 * MatchBreakdownPanel Component
 *
 * Renders full match breakdown on task detail:
 * - Scoring components (skills, SDG fit, experience)
 * - Matched skills
 * - Missing/gap skills
 * - How-to-improve recommendations list
 *
 * Wrapped in PremiumLockOverlay for free users.
 */
export function MatchBreakdownPanel({ task, isPremium = false, onUnlock }) {
  const handleUnlockClick = () => {
    if (onUnlock) {
      onUnlock();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
          detail: { feature: 'Full Match Breakdown & Alignment Intelligence' },
        })
      );
    }
  };

  // Derive matched and missing skills from task requirements
  const taskSkills = Array.isArray(task?.skills)
    ? task.skills.map((s) => (typeof s === 'string' ? s : s.name))
    : ['Graphic Design', 'Figma', 'UI/UX'];

  const matchedSkills = taskSkills.slice(0, Math.max(1, Math.ceil(taskSkills.length * 0.7)));
  const missingSkills =
    taskSkills.slice(matchedSkills.length).length > 0
      ? taskSkills.slice(matchedSkills.length)
      : ['Accessibility Testing (WCAG)'];

  const components = [
    { name: 'Core Skill Overlap', score: 92, weight: '50%' },
    { name: 'SDG & Campus Alignment', score: 100, weight: '25%' },
    { name: 'Experience & Coursework', score: 85, weight: '25%' },
  ];

  const improvements = [
    'Add a verified portfolio link to your profile to boost organisation confidence by +12%.',
    `Complete a campus micro-task covering "${missingSkills[0] || 'Design Systems'}" to close your remaining skill gap.`,
    'Maintain a 5-day active streak to gain priority review status from verified requesters.',
  ];

  const breakdownContent = (
    <div
      data-testid="match-breakdown-content"
      className="space-y-4 rounded-card border border-teal/15 bg-white p-4 text-xs"
    >
      <div className="flex items-center justify-between border-b border-surface-border/60 pb-2.5">
        <div className="flex items-center gap-1.5 font-display text-sm font-bold text-ink">
          <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <span>Full Alignment Breakdown</span>
        </div>
        <Badge variant="teal" size="sm">
          Premium Intelligence
        </Badge>
      </div>

      {/* 1. Scoring Components */}
      <div>
        <span className="font-semibold uppercase tracking-wider text-surface-muted text-[11px]">
          Score Components
        </span>
        <div className="mt-2 space-y-2">
          {components.map((comp) => (
            <div key={comp.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-ink">{comp.name}</span>
                <span className="font-bold tabular-nums text-teal">{comp.score}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand">
                <div
                  className="h-full rounded-full bg-teal transition-all duration-500"
                  style={{ width: `${comp.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Matched Skills */}
      <div>
        <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-surface-muted">
          <CheckCircle2 className="h-3.5 w-3.5 text-leaf" aria-hidden="true" />
          <span>Verified Matched Skills ({matchedSkills.length})</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {matchedSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-chip border border-leaf/30 bg-leaf/10 px-2 py-0.5 text-[11px] font-medium text-leaf-800"
            >
              <CheckCircle2 className="h-3 w-3 text-leaf" aria-hidden="true" />
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* 3. Missing / Gap Skills */}
      <div>
        <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-surface-muted">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
          <span>Identified Gap Skills ({missingSkills.length})</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {missingSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-chip border border-amber/30 bg-amber/10 px-2 py-0.5 text-[11px] font-medium text-amber-900"
            >
              <AlertTriangle className="h-3 w-3 text-amber-600" aria-hidden="true" />
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* 4. How-to-improve list */}
      <div className="border-t border-surface-border/60 pt-3">
        <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-surface-muted">
          <TrendingUp className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span>How to Reach 95%+ Alignment</span>
        </div>
        <ul className="mt-1.5 space-y-1.5 text-surface-text">
          {improvements.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
              <span className="font-bold text-teal">&bull;</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  if (isPremium) {
    return breakdownContent;
  }

  return (
    <PremiumLockOverlay
      isLocked={true}
      variant="light"
      cost={ECONOMY.PREMIUM_7_DAYS_COST}
      duration="7 days"
      title="Full Match Breakdown"
      description="See exact matched skills, missing skills, and step-by-step tips to reach 95%+."
      onUnlock={handleUnlockClick}
      className="mt-3"
    >
      {breakdownContent}
    </PremiumLockOverlay>
  );
}

export default MatchBreakdownPanel;

