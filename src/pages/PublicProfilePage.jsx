import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  GraduationCap,
  Flame,
  CheckCircle2,
  ExternalLink,
  Clock,
  BookOpen,
  ArrowLeft,
  Sparkles,
  Share2,
  Flag,
} from 'lucide-react';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ReportDialog } from '../components/ui/ReportDialog.jsx';
import { SDG_METADATA } from '../features/profile/components/SdgSelector.jsx';
import { normalizeStudentProfile } from '../features/profile/lib/profileAdapter.js';

const LEVEL_LABELS = {
  1: 'Beginner',
  2: 'Elementary',
  3: 'Intermediate',
  4: 'Advanced',
  5: 'Expert',
};

export function PublicProfilePage() {
  const { id } = useParams();
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);

  const {
    data: profile,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.students.detail(id),
    queryFn: async () => {
      const res = await apiClient.get(`/api/students/${id}`);
      const raw = res?.data ?? res;
      return raw ? normalizeStudentProfile(raw) : raw;
    },
    retry: false,
  });

  // Loading skeleton
  if (isLoading) {
    return (
      <main
        className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8"
        role="status"
        aria-label="Loading student profile..."
      >
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-60 w-full rounded-card" />
      </main>
    );
  }

  // Handle 404 or private profile with a neutral message
  if (isError || !profile) {
    const isNotFound = error?.code === 'NOT_FOUND' || error?.status === 404;
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <EmptyState
          titleLevel="h1"
          title={isNotFound ? 'Profile Not Available' : 'Unable to Load Profile'}
          description={
            isNotFound
              ? 'This student profile is private or does not exist.'
              : error?.message || 'Something went wrong while retrieving this student profile.'
          }
          action={
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link to="/tasks">
                <Button variant="primary" size="md">
                  Explore Campus Tasks
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline" size="md">
                  Back to Home
                </Button>
              </Link>
            </div>
          }
        />
      </main>
    );
  }

  const sdgMap = new Map(SDG_METADATA.map((s) => [s.number, s.name]));

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 pb-16 sm:px-6 lg:px-8">
      {/* Back button & Report profile */}
      <div className="flex items-center justify-between">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B5C55] dark:text-teal-soft hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Tasks</span>
        </Link>

        <Button
          variant="ghost"
          size="xs"
          onClick={() => setIsReportDialogOpen(true)}
          className="text-[#4B5563] dark:text-surface-muted hover:text-danger gap-1.5"
          leftIcon={<Flag className="h-3.5 w-3.5" aria-hidden="true" />}
          aria-label={`Report profile of ${profile.name || 'student'}`}
          data-testid="report-profile-btn"
        >
          Report Profile
        </Button>
      </div>

      {/* Main Profile Header Card */}
      <section
        aria-label="Student Identity"
        className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-20 w-20 rounded-full border-2 border-teal object-cover shadow-soft"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-teal text-2xl font-bold text-sand shadow-soft">
                {(profile.name || 'S')[0]}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-surface-heading sm:text-3xl">
                  {profile.name}
                </h1>
                <Badge variant="teal" size="sm">
                  Verified Student
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563] dark:text-surface-muted">
                <span className="flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                  <span>{profile.university || 'State University'}</span>
                </span>
                {profile.weeklyHours > 0 && (
                  <>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                      <span>{profile.weeklyHours} hrs / week availability</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
            {profile.streak > 0 && (
              <div className="flex items-center gap-1.5 rounded-chip bg-amber/15 px-3 py-1 text-xs font-bold text-[#92400E] dark:text-amber">
                <Flame className="h-4 w-4 text-amber" aria-hidden="true" />
                <span>{profile.streak}-Day Streak</span>
              </div>
            )}

            {profile.completedTasksCount > 0 && (
              <div className="flex items-center gap-1.5 rounded-chip bg-leaf/15 px-3 py-1 text-xs font-bold text-[#166534] dark:text-green-300">
                <CheckCircle2 className="h-4 w-4 text-[#166534] dark:text-green-300" aria-hidden="true" />
                <span>{profile.completedTasksCount} Verified Tasks</span>
              </div>
            )}
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <div className="mt-6 border-t border-surface-border pt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
              About
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-surface-text">
              {profile.bio}
            </p>
          </div>
        )}

        {/* External Links */}
        {profile.links && profile.links.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 pt-2">
            {profile.links.map((link, idx) => {
              let displayLabel = link;
              try {
                const url = new URL(link);
                displayLabel = url.hostname.replace('www.', '') + (url.pathname !== '/' ? url.pathname : '');
              } catch {
                displayLabel = link;
              }

              return (
                <a
                  key={idx}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-chip border border-surface-border bg-brand-soft px-3 py-1 text-xs font-medium text-[#0B5C55] dark:text-teal-soft transition-colors hover:bg-teal-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  <span>{displayLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* Grid of Skills & Focus */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Verified Skills */}
        <section
          aria-label="Verified Skills"
          className="space-y-3 rounded-card border border-surface-border bg-surface-card p-6 shadow-soft"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-brand-text" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-surface-heading">
              Skills &amp; Capabilities
            </h2>
          </div>

          {profile.skills && profile.skills.length > 0 ? (
            <div className="space-y-2 pt-2">
              {profile.skills.map((item) => (
                <div
                  key={item.skill}
                  className="flex items-center justify-between rounded-md border border-surface-border bg-surface-mutedBg px-3.5 py-2 text-xs"
                >
                  <span className="font-semibold text-surface-heading">{item.skill}</span>
                  <Badge variant="teal" size="sm" className="tabular-nums">
                    Level {item.level} &bull; {LEVEL_LABELS[item.level] || 'Proficient'}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4B5563] dark:text-surface-muted">
              No skills listed on this public profile.
            </p>
          )}

          {profile.interestsText && (
            <div className="pt-3 border-t border-surface-border">
              <span className="text-xs font-semibold text-surface-heading">Interests: </span>
              <span className="text-xs text-[#4B5563] dark:text-surface-muted">{profile.interestsText}</span>
            </div>
          )}
        </section>

        {/* UN SDG Focus Areas */}
        <section
          aria-label="SDG Focus Areas"
          className="space-y-3 rounded-card border border-surface-border bg-surface-card p-6 shadow-soft"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-brand-text" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-surface-heading">
              UN SDG Focus Areas
            </h2>
          </div>

          {profile.sdgInterests && profile.sdgInterests.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-2">
              {profile.sdgInterests.map((sdgNum) => (
                <div
                  key={sdgNum}
                  className="inline-flex items-center gap-1.5 rounded-chip border border-surface-border bg-brand-soft px-2.5 py-1 text-xs font-medium text-surface-heading"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-teal text-[10px] font-bold text-white">
                    {sdgNum}
                  </span>
                  <span>{sdgMap.get(sdgNum) || `SDG ${sdgNum}`}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#4B5563] dark:text-surface-muted">
              No UN SDG areas specified yet.
            </p>
          )}
        </section>
      </div>

      {/* Public Impact Passport Callout (if enabled) */}
      {profile.passportPublic && profile.passportId && (
        <section
          aria-label="Verified Impact Passport"
          className="flex flex-col gap-4 rounded-card border border-teal/30 bg-brand-soft p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Share2 className="h-4 w-4 text-brand-text" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-surface-heading">
                Verified Impact Passport Available
              </h3>
            </div>
            <p className="text-xs text-[#4B5563] dark:text-surface-muted">
              View verified deliverable logs, campus organisation ratings, and cumulative hours.
            </p>
          </div>

          <Link to={`/passport/${profile.passportId}`}>
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              <span>View Impact Passport</span>
              <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>
        </section>
      )}

      {/* Report Profile Dialog */}
      <ReportDialog
        isOpen={isReportDialogOpen}
        onClose={() => setIsReportDialogOpen(false)}
        targetType="user"
        targetId={profile.id || profile.studentId || id}
        targetTitle={profile.name || 'Student Profile'}
      />
    </main>
  );
}

export default PublicProfilePage;
