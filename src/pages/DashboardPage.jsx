import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth.js';
import { useRole } from '../features/auth/useRole.js';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { PremiumBadge } from '../components/ui/PremiumBadge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import {
  Flame,
  Award,
  Wallet,
  ArrowRight,
  Clock,
  Briefcase,
  CheckCircle2,
  Shield,
} from 'lucide-react';

export function DashboardPage() {
  const { user, coins, isPremium } = useAuth();
  const { role, isRequester, isAdmin } = useRole();

  const { data: streak } = useQuery({
    queryKey: queryKeys.streak.root,
    queryFn: () => apiClient.get('/api/streak'),
    staleTime: 1000 * 60 * 5,
  });

  const { data: projectsData } = useQuery({
    queryKey: queryKeys.projects.all,
    queryFn: () => apiClient.get('/api/projects'),
    staleTime: 1000 * 60 * 2,
  });

  const recentTasks = projectsData?.projects?.slice(0, 3) || [];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-card border border-teal/20 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Welcome back, {user?.name || 'Explorer'}!
              </h1>
              {role && (
                <Badge variant="teal" size="sm" className="capitalize">
                  {role}
                </Badge>
              )}
              {isPremium && !isRequester && !isAdmin && <PremiumBadge size="sm" />}
            </div>
            <p className="font-body mt-1.5 text-sm text-surface-muted">
              {isRequester
                ? 'Manage active organization tasks and review student submissions.'
                : isAdmin
                ? 'System administration, moderation, and role management.'
                : 'Ready to learn and earn? Complete micro-tasks to level up your Impact Passport.'}
            </p>
          </div>

          {!isRequester && !isAdmin && (
            <div className="flex items-center gap-3">
              <CoinChip amount={coins} size="lg" animateBounce />
              <div className="flex items-center gap-1.5 rounded-chip border border-amber/30 bg-amber/15 px-3 py-1 text-sm font-bold text-[#B45309]">
                <Flame className="h-4 w-4 text-amber" />
                <span>{streak?.currentStreak || user?.streak || 5} Day Streak</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {isRequester ? (
          <>
            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Active Tasks
                </span>
                <Briefcase className="h-5 w-5 text-teal" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-ink">3</span>
                <span className="text-xs text-surface-muted">open listings</span>
              </div>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Pending Submissions
                </span>
                <Clock className="h-5 w-5 text-amber" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-[#B45309]">2</span>
                <span className="text-xs text-surface-muted">awaiting review</span>
              </div>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Approved Impact
                </span>
                <CheckCircle2 className="h-5 w-5 text-leaf" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-leaf">14</span>
                <span className="text-xs text-surface-muted">tasks completed</span>
              </div>
            </div>
          </>
        ) : isAdmin ? (
          <>
            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Platform Oversight
                </span>
                <Shield className="h-5 w-5 text-teal" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-ink">Active</span>
                <span className="text-xs text-surface-muted">campus network</span>
              </div>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Open Tasks
                </span>
                <Briefcase className="h-5 w-5 text-teal" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-ink">3</span>
                <span className="text-xs text-surface-muted">verified listings</span>
              </div>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  System Health
                </span>
                <CheckCircle2 className="h-5 w-5 text-leaf" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-leaf">100%</span>
                <span className="text-xs text-surface-muted">all systems normal</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Active Streak
                </span>
                <Flame className="h-5 w-5 text-amber" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-ink">
                  {streak?.currentStreak || user?.streak || 5}
                </span>
                <span className="text-xs text-surface-muted">days consecutive</span>
              </div>
            </div>

            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Available Coins
                </span>
                <Wallet className="h-5 w-5 text-teal" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-ink">{coins}</span>
                <span className="text-xs text-surface-muted">SkillCoins</span>
              </div>
            </div>

            <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Verified Tasks
                </span>
                <Award className="h-5 w-5 text-leaf" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-ink">
                  {user?.completedTasksCount || 8}
                </span>
                <span className="text-xs text-surface-muted">completed &amp; verified</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recommended Opportunities */}
      <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Featured Micro-Tasks</h2>
            <p className="mt-0.5 text-xs text-surface-muted">
              Fixed-scope opportunities matching your verified skills
            </p>
          </div>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-chip px-2.5 py-1"
          >
            <span>View All</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {recentTasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between rounded-card border border-teal/10 bg-sand p-4 transition-all duration-micro hover:border-teal/30 hover:shadow-soft"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-chip bg-white px-2.5 py-0.5 text-[11px] font-semibold text-teal border border-teal/15">
                    {task.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-chip bg-teal-soft/60 px-2 py-0.5 text-[11px] font-semibold text-teal">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>{task.estimatedHours}h effort</span>
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-ink line-clamp-1">
                  {task.title}
                </h3>
                <p className="mt-1 text-xs text-surface-muted line-clamp-2">
                  {task.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-teal/10 flex items-center justify-between">
                <span className="text-[11px] font-medium text-surface-muted">+20 coins on completion</span>
                <Link to={`/tasks/${task.id}`}>
                  <Button variant="ghost" size="sm" className="text-xs py-1 px-2.5">
                    Details
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;

