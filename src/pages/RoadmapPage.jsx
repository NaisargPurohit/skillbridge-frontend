import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { premiumApi } from '../features/premium/api/premiumApi.js';
import { queryKeys } from '../lib/api/query.js';
import { useAuth } from '../features/auth/useAuth.js';
import { PremiumLockOverlay } from '../features/premium/components/PremiumLockOverlay.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { ECONOMY } from '../config/economy.js';
import { API_EVENTS } from '../lib/api/client.js';
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Milestone,
  RefreshCw,
  Award,
} from 'lucide-react';

const TARGET_ROLES = [
  { value: 'frontend_contributor', label: 'Campus Web & Frontend Contributor' },
  { value: 'sustainability_lead', label: 'Campus Sustainability Project Lead' },
  { value: 'data_visualizer', label: 'Data Visualisation & Research Specialist' },
  { value: 'outreach_coordinator', label: 'Community Outreach Coordinator' },
];

export function RoadmapPage() {
  const { user } = useAuth();
  const isPremium = Boolean(user?.isPremium);

  const [selectedRole, setSelectedRole] = useState('frontend_contributor');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.premium.roadmap(selectedRole),
    queryFn: async () => {
      return premiumApi.getRoadmap(selectedRole);
    },
    staleTime: 1000 * 60 * 2,
  });

  const handleUnlock = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
          detail: { feature: 'Personalized Skill-Gap Roadmaps' },
        })
      );
    }
  };

  const roadmap = data || {
    roleTitle: 'Campus Web & Frontend Contributor',
    readinessScore: 68,
    acquiredSkills: [
      { name: 'React', currentLevel: 3, targetLevel: 3 },
      { name: 'JavaScript', currentLevel: 3, targetLevel: 3 },
      { name: 'Git & GitHub', currentLevel: 2, targetLevel: 2 },
    ],
    gapSkills: [
      { name: 'Tailwind CSS', currentLevel: 0, targetLevel: 2, priority: 'High' },
      { name: 'Accessibility (WCAG)', currentLevel: 1, targetLevel: 2, priority: 'Medium' },
    ],
    milestones: [
      {
        step: 1,
        title: 'Level Up UI Styling Fundamentals',
        description: 'Learn modern CSS utility patterns by completing 1 campus styling micro-task.',
        completed: false,
      },
      {
        step: 2,
        title: 'Deliver an Accessible Campus Dashboard',
        description: 'Collaborate with a student club on an accessible interactive tool.',
        completed: false,
      },
      {
        step: 3,
        title: 'Earn Verified Impact Passport Credential',
        description: 'Receive 5-star feedback to unlock senior campus contributor badge.',
        completed: false,
      },
    ],
    recommendedTasks: [
      {
        id: 'rec-1',
        title: 'Implement accessible filter bar for Library Archive',
        organization: 'University Library',
        reward: 20,
        missingSkillTargeted: 'Accessibility (WCAG)',
      },
      {
        id: 'rec-2',
        title: 'Refactor Solar Initiative dashboard to Tailwind CSS',
        organization: 'Campus Solar Team',
        reward: 20,
        missingSkillTargeted: 'Tailwind CSS',
      },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {/* Page Header with single visible h1 */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            Skill-Gap Roadmap &amp; Career Milestones
          </h1>
          <p className="font-body text-xs text-surface-muted sm:text-sm">
            AI-driven trajectory mapping student profile skills to high-demand campus and industry
            roles.
          </p>
        </div>

        <div>
          {isPremium ? (
            <Badge variant="teal" size="lg">
              <Sparkles className="mr-1 h-3.5 w-3.5 text-brand-text" />
              Full Roadmap Active
            </Badge>
          ) : (
            <Badge variant="warning" size="lg">
              Roadmap Preview
            </Badge>
          )}
        </div>
      </div>

      {/* Role Selector Card */}
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:w-80">
            <Select
              id="roadmap-role-select"
              label="Target Specialisation"
              variant="light"
              options={TARGET_ROLES}
              value={selectedRole}
              onChange={(val) => setSelectedRole(val)}
            />
          </div>

          <div className="flex items-center gap-3 rounded-card border border-surface-border bg-surface-mutedBg px-4 py-2.5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-surface-muted">
                Role Readiness Score
              </span>
              <p className="font-display text-xl font-bold text-surface-heading">
                {isLoading ? '...' : `${roadmap.readinessScore}% Match`}
              </p>
            </div>
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-teal text-sand">
              <Compass className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Roadmap Content & Step Progression */}
      {isLoading ? (
        <div className="space-y-4" role="status" aria-label="Loading roadmap...">
          <Skeleton className="h-40 w-full rounded-card" />
          <Skeleton className="h-64 w-full rounded-card" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="border-danger/25 bg-danger/5 rounded-card border p-6 text-center"
        >
          <p className="font-body text-sm font-medium text-danger dark:text-red-400">
            {error?.message || 'Failed to load skill-gap roadmap.'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            className="mt-4"
          >
            Try Again
          </Button>
        </div>
      ) : (
        <PremiumLockOverlay
          isLocked={!isPremium}
          variant="light"
          cost={ECONOMY.PREMIUM_7_DAYS_COST}
          duration="7 days"
          title="Personalized Skill-Gap Roadmap"
          description="Unlock milestone steps, missing skill requirements, and direct campus task recommendations to reach 100% readiness."
          onUnlock={handleUnlock}
          className="space-y-6"
        >
          <div className="space-y-6">
            {/* Skills Comparison: Acquired vs Gap */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Acquired Skills Card */}
              <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3">
                <div className="flex items-center gap-2 border-b border-surface-border/60 pb-2">
                  <CheckCircle2 className="h-4 w-4 text-[#15803d] dark:text-green-400" />
                  <h2 className="font-display text-sm font-bold text-surface-heading">
                    Verified Acquired Skills ({roadmap.acquiredSkills.length})
                  </h2>
                </div>
                <ul className="space-y-2 text-xs">
                  {roadmap.acquiredSkills.map((s) => (
                    <li
                      key={s.name}
                      className="flex items-center justify-between rounded-lg bg-surface-mutedBg p-2.5"
                    >
                      <span className="font-semibold text-surface-heading">{s.name}</span>
                      <Badge variant="leaf" size="sm">
                        Level {s.currentLevel} (Ready)
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Identified Gap Skills Card */}
              <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3">
                <div className="flex items-center gap-2 border-b border-surface-border/60 pb-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <h2 className="font-display text-sm font-bold text-surface-heading">
                    Target Gap Skills ({roadmap.gapSkills.length})
                  </h2>
                </div>
                <ul className="space-y-2 text-xs">
                  {roadmap.gapSkills.map((s) => (
                    <li
                      key={s.name}
                      className="flex items-center justify-between rounded-lg bg-amber/5 border border-amber/20 p-2.5"
                    >
                      <div>
                        <span className="font-semibold text-surface-heading">{s.name}</span>
                        <p className="text-[11px] text-surface-muted">
                          Needs Level {s.targetLevel} &bull; Priority: {s.priority}
                        </p>
                      </div>
                      <Badge variant="warning" size="sm">
                        Level {s.currentLevel} / {s.targetLevel}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Career Milestone Steps */}
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-4">
              <div className="flex items-center gap-2 border-b border-surface-border/60 pb-2">
                <Milestone className="h-4 w-4 text-brand-text" />
                <h2 className="font-display text-base font-bold text-surface-heading">
                  Actionable Milestone Steps
                </h2>
              </div>

              <div className="space-y-3">
                {roadmap.milestones.map((m) => (
                  <div
                    key={m.step}
                    className="flex items-start gap-3 rounded-lg border border-surface-border/80 p-3.5 transition-colors hover:bg-surface-mutedBg"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal text-sand text-xs font-bold">
                      {m.step}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-surface-heading">{m.title}</h3>
                      <p className="mt-0.5 text-xs text-surface-muted leading-relaxed">
                        {m.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Campus Tasks to Close Gaps */}
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-4">
              <div className="flex items-center justify-between border-b border-surface-border/60 pb-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-600" />
                  <h2 className="font-display text-base font-bold text-surface-heading">
                    Recommended Campus Tasks to Close Gaps
                  </h2>
                </div>
                <Link to="/tasks" className="text-xs font-semibold text-brand-text hover:underline">
                  Browse all tasks &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {roadmap.recommendedTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between rounded-lg border border-surface-border bg-surface-mutedBg p-4 transition-all hover:border-teal hover:shadow-soft"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-surface-muted">
                        <span className="font-medium">{t.organization}</span>
                        <Badge variant="teal" size="sm">
                          +{t.reward} coins
                        </Badge>
                      </div>
                      <h3 className="mt-1.5 font-display text-sm font-bold text-surface-heading leading-snug">
                        {t.title}
                      </h3>
                      <p className="mt-1 text-xs text-brand-text font-medium">
                        Targeting: {t.missingSkillTargeted}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-surface-border/60">
                      <Link to="/tasks" className="inline-flex items-center gap-1 text-xs font-bold text-brand-text hover:underline">
                        <span>View task requirements</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PremiumLockOverlay>
      )}
    </div>
  );
}

export default RoadmapPage;

