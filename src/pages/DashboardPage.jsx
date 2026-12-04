import React from 'react';
import { useAuth } from '../features/auth/useAuth.js';
import { useRole } from '../features/auth/useRole.js';
import { StudentDashboard } from '../features/dashboard/index.js';
import { Badge } from '../components/ui/Badge.jsx';
import {
  Clock,
  Briefcase,
  CheckCircle2,
  Shield,
} from 'lucide-react';

export function DashboardPage() {
  const { user } = useAuth();
  const { role, isRequester, isAdmin } = useRole();

  // If user is a student, render the comprehensive StudentDashboard
  if (!isRequester && !isAdmin) {
    return <StudentDashboard />;
  }

  // Non-student views (Organisation Requester or System Admin)
  return (
    <div className="space-y-8" data-testid="dashboard-page">
      {/* Welcome Banner */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
                Welcome back, {user?.name || 'Explorer'}!
              </h1>
              {role && (
                <Badge variant="teal" size="sm" className="capitalize">
                  {role}
                </Badge>
              )}
            </div>
            <p className="font-body mt-1.5 text-sm text-[#4B5563] dark:text-surface-muted">
              {isRequester
                ? 'Manage active organization tasks and review student submissions.'
                : 'System administration, moderation, and role management.'}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {isRequester ? (
          <>
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                  Active Tasks
                </span>
                <Briefcase className="h-5 w-5 text-brand-text" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-surface-heading">3</span>
                <span className="text-xs text-[#4B5563] dark:text-surface-muted">open listings</span>
              </div>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                  Pending Submissions
                </span>
                <Clock className="h-5 w-5 text-amber" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-[#92400E] dark:text-amber">2</span>
                <span className="text-xs text-[#4B5563] dark:text-surface-muted">awaiting review</span>
              </div>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                  Approved Impact
                </span>
                <CheckCircle2 className="h-5 w-5 text-[#15803d] dark:text-green-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-[#15803d] dark:text-green-400">14</span>
                <span className="text-xs text-[#4B5563] dark:text-surface-muted">tasks completed</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                  Platform Oversight
                </span>
                <Shield className="h-5 w-5 text-brand-text" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-surface-heading">Active</span>
                <span className="text-xs text-[#4B5563] dark:text-surface-muted">campus network</span>
              </div>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                  Open Tasks
                </span>
                <Briefcase className="h-5 w-5 text-brand-text" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-surface-heading">3</span>
                <span className="text-xs text-[#4B5563] dark:text-surface-muted">verified listings</span>
              </div>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                  System Health
                </span>
                <CheckCircle2 className="h-5 w-5 text-[#15803d] dark:text-green-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-[#15803d] dark:text-green-400">100%</span>
                <span className="text-xs text-[#4B5563] dark:text-surface-muted">all systems normal</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;
