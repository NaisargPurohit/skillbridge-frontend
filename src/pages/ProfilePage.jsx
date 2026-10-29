import React from 'react';
import { useAuth } from '../features/auth/useAuth.js';
import { useRole } from '../features/auth/useRole.js';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { PremiumBadge } from '../components/ui/PremiumBadge.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Mail, GraduationCap, Flame, Building2, Shield } from 'lucide-react';

export function ProfilePage() {
  const { user, coins, isPremium } = useAuth();
  const { role, isRequester, isAdmin } = useRole();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {isRequester ? 'Organisation Profile' : 'User Profile'}
        </h1>
        <p className="mt-1 font-body text-sm text-surface-muted">
          {isRequester
            ? 'Your campus organisation details and coordinator profile.'
            : 'Your campus identity and verification details.'}
        </p>
      </div>

      <div className="rounded-card border border-teal/20 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user?.name || 'User avatar'}
              className="h-20 w-20 rounded-full border-2 border-teal object-cover shadow-soft"
            />
          ) : (
            <div className="bg-teal flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold text-sand shadow-soft">
              {(user?.name || 'U')[0]}
            </div>
          )}

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-bold text-ink">{user?.name}</h2>
              {role && (
                <Badge variant="teal" size="sm" className="capitalize">
                  {role}
                </Badge>
              )}
              {isPremium && !isRequester && !isAdmin && <PremiumBadge size="sm" />}
            </div>

            <p className="font-body text-sm text-surface-muted max-w-xl">
              {user?.bio ||
                (isRequester
                  ? 'Campus organisation coordinator managing micro-tasks and student deliverables.'
                  : isAdmin
                  ? 'System administrator overseeing campus verifications and community guidelines.'
                  : 'Campus micro-worker building a verified record of community impact.')}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-surface-muted pt-1">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-teal" />
                {user?.email}
              </span>
              {isRequester ? (
                <>
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-teal" />
                    {user?.organization || 'University Green Initiative'}
                  </span>
                  {user?.department && (
                    <span className="flex items-center gap-1">
                      <span>&bull;</span>
                      <span>{user.department}</span>
                    </span>
                  )}
                </>
              ) : isAdmin ? (
                <span className="flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-teal" />
                  Campus Administration
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-teal" />
                  {user?.university || 'Campus Network'}
                </span>
              )}
            </div>
          </div>

          {!isRequester && !isAdmin && (
            <div className="flex sm:flex-col items-center gap-3">
              <CoinChip amount={coins} size="md" />
              <div className="flex items-center gap-1 rounded-chip bg-amber/15 px-2.5 py-1 text-xs font-bold text-[#B45309]">
                <Flame className="h-3.5 w-3.5 text-amber" />
                <span>{user?.streak || 5} Days</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
          <h3 className="font-display text-base font-bold text-ink">Account &amp; Permissions</h3>
          <p className="mt-1 text-xs text-surface-muted">
            Roles and permissions are verified by campus administrators.
          </p>
          <div className="mt-4 space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-teal/10 pb-2">
              <span className="text-surface-muted">Current Role</span>
              <span className="font-semibold text-ink capitalize">{role || 'student'}</span>
            </div>
            <div className="flex items-center justify-between border-b border-teal/10 pb-2">
              <span className="text-surface-muted">Account Status</span>
              <span className="font-semibold text-leaf">Active &amp; Verified</span>
            </div>
            {!isRequester && !isAdmin && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-surface-muted">Membership Tier</span>
                <span className="font-semibold text-ink">
                  {isPremium ? 'SkillBridge Premium' : 'Standard Student'}
                </span>
              </div>
            )}
            {isRequester && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-surface-muted">Partner Type</span>
                <span className="font-semibold text-ink">Registered Campus Organisation</span>
              </div>
            )}
            {isAdmin && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-surface-muted">Administrative Access</span>
                <span className="font-semibold text-ink">Full Campus Oversight</span>
              </div>
            )}
          </div>
        </div>

        {isRequester ? (
          <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
            <h3 className="font-display text-base font-bold text-ink">Organisation Details</h3>
            <p className="mt-1 text-xs text-surface-muted">
              Campus entity registered to post micro-tasks.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-teal/10 pb-2">
                <span className="text-surface-muted">Organisation Name</span>
                <span className="font-semibold text-ink">
                  {user?.organization || 'University Green Initiative'}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-teal/10 pb-2">
                <span className="text-surface-muted">Department</span>
                <span className="font-semibold text-ink">
                  {user?.department || 'Sustainability Office'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-surface-muted">Verification Status</span>
                <span className="font-semibold text-leaf">Verified by Campus Organisations</span>
              </div>
            </div>
          </div>
        ) : isAdmin ? (
          <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
            <h3 className="font-display text-base font-bold text-ink">Platform Administration</h3>
            <p className="mt-1 text-xs text-surface-muted">
              Campus governance and moderation authority.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-teal/10 pb-2">
                <span className="text-surface-muted">Admin Role</span>
                <span className="font-semibold text-ink">Campus Moderator &amp; Administrator</span>
              </div>
              <div className="flex items-center justify-between border-b border-teal/10 pb-2">
                <span className="text-surface-muted">Scope</span>
                <span className="font-semibold text-ink">All University Departments</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-surface-muted">Verification Status</span>
                <span className="font-semibold text-leaf">Active Administrator</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
            <h3 className="font-display text-base font-bold text-ink">Impact Records</h3>
            <p className="mt-1 text-xs text-surface-muted">
              Completed micro-tasks and verified deliverables.
            </p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-teal/10 pb-2">
                <span className="text-surface-muted">Verified Tasks Completed</span>
                <span className="font-semibold text-ink">{user?.completedTasksCount || 8}</span>
              </div>
              <div className="flex items-center justify-between border-b border-teal/10 pb-2">
                <span className="text-surface-muted">Impact Passport ID</span>
                <span className="font-mono font-semibold text-teal">
                  {user?.passportId || 'pass_maya_01'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-surface-muted">Verification Status</span>
                <span className="font-semibold text-leaf">Verified Campus Student</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;

