import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tasksApi } from '../api/tasksApi.js';
import { queryKeys } from '../../../lib/api/query.js';
import { useRole } from '../../auth/useRole.js';
import { ProgressRing } from '../../../components/ui/ProgressRing.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { Sparkles, ArrowRight, Leaf, Clock } from 'lucide-react';

/**
 * SuggestedTasksRow Component
 *
 * Renders the top three personalized task recommendations from GET /api/projects/matches.
 * Displays:
 * - Match percentage ring (ProgressRing)
 * - One-line reason for recommendation
 * - Task title, organisation, and quick meta tags
 */
export function SuggestedTasksRow() {
  const { isStudent } = useRole();

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.projects.matches,
    queryFn: () => tasksApi.getMatches(),
    enabled: isStudent,
  });

  if (!isStudent) {
    return null;
  }

  const matches = data?.matches || data?.items || (Array.isArray(data) ? data : []);

  if (error || (!isLoading && matches.length === 0)) {
    return null; // Gracefully degrade if no matches or service temporarily down
  }

  return (
    <section aria-label="Suggested for you" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-brand-text">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="font-display text-lg font-bold text-surface-heading sm:text-xl">
            Suggested for you
          </h2>
        </div>
        <span className="text-xs font-medium text-[#4B5563] dark:text-surface-muted">
          Based on your profile skills &amp; SDG focus
        </span>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-card border border-surface-border bg-surface-card p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => {
            const percentage = match.matchPercentage ?? match.matchScore ?? 80;
            const org = match.organization || match.requester?.organization || 'Campus Organisation';

            return (
              <Link
                key={match.id}
                to={`/tasks/${match.id}`}
                data-testid={`suggested-task-${match.id}`}
                className="group relative flex flex-col justify-between rounded-card border border-surface-border bg-surface-card bg-gradient-to-br from-surface-card to-teal-soft/10 dark:to-teal/15 p-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-teal dark:hover:border-teal-soft hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <div className="shrink-0">
                      <ProgressRing
                        value={percentage}
                        size={52}
                        strokeWidth={5}
                        colorClass="text-brand-text"
                        label="Skill match score"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {match.isGreenTask && (
                          <span
                            className="inline-flex items-center text-[#15803d] dark:text-green-400 shrink-0"
                            title="Green Task"
                          >
                            <Leaf className="h-3.5 w-3.5" aria-label="Green Task" />
                          </span>
                        )}
                        <span className="text-xs font-semibold text-surface-text truncate">
                          {org}
                        </span>
                      </div>

                      <h3 className="mt-1 font-display text-sm font-bold text-surface-heading group-hover:text-teal transition-colors line-clamp-1">
                        {match.title}
                      </h3>

                      <p data-testid={`match-reason-${match.id}`} className="mt-0.5 font-body text-xs text-[#4B5563] dark:text-surface-muted line-clamp-1 leading-relaxed">
                        {match.matchReason}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-surface-border pt-2.5 text-xs text-[#4B5563] dark:text-surface-muted">
                  <span className="inline-flex items-center gap-1 font-medium text-surface-heading">
                    <Clock className="h-3 w-3 text-brand-text shrink-0" aria-hidden="true" />
                    <span>Est. {match.estimatedHours || 3}h</span>
                  </span>

                  <span className="inline-flex items-center gap-1 font-semibold text-brand-text group-hover:translate-x-0.5 transition-transform">
                    <span>View Task</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default SuggestedTasksRow;
