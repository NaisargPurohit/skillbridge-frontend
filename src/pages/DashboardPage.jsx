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
              {isPremium && <PremiumBadge size="sm" />}
            </div>
            <p className="font-body mt-1.5 text-sm text-surface-muted">
              {isRequester
                ? 'Manage active organization tasks and review student submissions.'
                : isAdmin
                ? 'System administration, moderation, and role management.'
                : 'Ready to learn and earn? Complete micro-tasks to level up your Impact Passport.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <CoinChip amount={coins} size="lg" animateBounce />
            <div className="flex items-center gap-1.5 rounded-chip border border-amber/30 bg-amber/15 px-3 py-1 text-sm font-bold text-[#B45309]">
              <Flame className="h-4 w-4 text-amber" />
              <span>{streak?.currentStreak || user?.streak || 5} Day Streak</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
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
          <Link to="/tasks">
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              View All
            </Button>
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
                  <CoinChip amount={task.rewardCoins} size="sm" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-ink line-clamp-1">
                  {task.title}
                </h3>
                <p className="mt-1 text-xs text-surface-muted line-clamp-2">
                  {task.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-teal/10 flex items-center justify-between">
                <span className="text-[11px] text-surface-muted">Est. {task.estimatedHours} hrs</span>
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

