import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/api/query.js';
import { useRole } from '../features/auth/useRole.js';
import {
  SuggestedTasksRow,
  TaskFilterBar,
  TaskCard,
  tasksApi,
} from '../features/tasks/index.js';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Button } from '../components/ui/Button.jsx';
import { AlertCircle, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

/**
 * TasksPage Discovery Screen (/tasks)
 *
 * Fully integrated micro-task exploration interface.
 * Implements URL-synchronized filtering, debounced search, suggested matches row,
 * paginated grid with skeleton and error states, and responsive layout for mobile (360-430px).
 */
export function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isStudent } = useRole();

  // Extract all query params for TanStack query key and request
  const q = searchParams.get('q') || '';
  const skill = searchParams.get('skill') || '';
  const effortMin = searchParams.get('effortMin') || '';
  const effortMax = searchParams.get('effortMax') || '';
  const dueBefore = searchParams.get('dueBefore') || '';
  const comp = searchParams.get('comp') || '';
  const green = searchParams.get('green') || '';
  const sdg = searchParams.get('sdg') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
  const limit = Math.max(1, parseInt(searchParams.get('limit'), 10) || 6);

  // Build query string for API request
  const apiParams = new URLSearchParams();
  if (q) apiParams.set('q', q);
  if (skill) apiParams.set('skill', skill);
  if (effortMin) apiParams.set('effortMin', effortMin);
  if (effortMax) apiParams.set('effortMax', effortMax);
  if (dueBefore) apiParams.set('dueBefore', dueBefore);
  if (comp) apiParams.set('comp', comp);
  if (green) apiParams.set('green', green);
  if (sdg) apiParams.set('sdg', sdg);
  if (sort) apiParams.set('sort', sort);
  apiParams.set('page', String(page));
  apiParams.set('limit', String(limit));

  const filterState = {
    q,
    skill,
    effortMin,
    effortMax,
    dueBefore,
    comp,
    green,
    sdg,
    sort,
    page,
    limit,
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.projects.list(filterState),
    queryFn: () => tasksApi.getTasks(apiParams),
  });

  const projects = data?.items || data?.projects || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || Math.max(1, Math.ceil(total / limit));

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    const next = new URLSearchParams();
    if (limit) next.set('limit', String(limit));
    setSearchParams(next);
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto px-2 sm:px-4 py-2">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
          Discover Micro-Tasks
        </h1>
        <p className="mt-1 font-body text-xs sm:text-sm text-[#4B5563] dark:text-surface-muted max-w-2xl">
          Verified, fixed-scope tasks for campus and community organisations. Complete tasks to earn
          virtual SkillCoins (no cash value) and build your Impact Passport.
        </p>
      </div>

      {/* Suggested for you row (Top 3 matches — students only) */}
      {isStudent && <SuggestedTasksRow />}

      {/* Filter and Search Bar */}
      <TaskFilterBar />

      {/* Main Task List Section */}
      <section aria-label="Available tasks" className="space-y-4">
        {/* Results summary header */}
        <div className="flex items-center justify-between text-xs text-[#4B5563] dark:text-surface-muted">
          <span>
            {isLoading ? (
              'Searching available tasks...'
            ) : (
              <>
                Showing <strong className="text-surface-heading">{projects.length}</strong> of{' '}
                <strong className="text-surface-heading">{total}</strong> {total === 1 ? 'task' : 'tasks'}
              </>
            )}
          </span>

          {totalPages > 1 && !isLoading && (
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
          )}
        </div>

        {/* Loading Skeleton State */}
        {isLoading && (
          <div
            data-testid="tasks-loading-skeleton"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-card border border-surface-border bg-surface-card p-5 space-y-3"
              >
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-20 rounded-chip" />
                  <Skeleton className="h-5 w-24 rounded-chip" />
                </div>
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-12 w-full" />
                <div className="flex justify-between pt-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div
            role="alert"
            data-testid="tasks-error-state"
            className="rounded-card border border-danger/25 bg-surface-card p-8 text-center shadow-soft"
          >
            <AlertCircle className="mx-auto h-10 w-10 text-danger dark:text-red-400" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-surface-heading">Unable to Load Tasks</h2>
            <p className="mt-1 font-body text-xs sm:text-sm text-[#4B5563] dark:text-surface-muted max-w-md mx-auto">
              We encountered a problem loading available tasks. Please check your network connection
              and try again.
            </p>
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && projects.length === 0 && (
          <div data-testid="tasks-empty-state">
            <EmptyState
              title="No tasks match your filters"
              description="Try adjusting your search query, clearing filters, or checking back soon for new task postings."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearFilters}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Clear all filters
                </Button>
              }
            />
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && !error && projects.length > 0 && (
          <div
            data-testid="tasks-grid"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {projects.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {!isLoading && !error && totalPages > 1 && (
          <nav
            aria-label="Tasks pagination"
            className="flex flex-wrap items-center justify-center gap-2 pt-6 pb-2"
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Go to previous page"
              leftIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Previous
            </Button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handlePageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`flex h-9 w-9 items-center justify-center rounded-card text-xs font-semibold transition-colors ${
                  p === page
                    ? 'bg-teal text-white shadow-soft'
                    : 'bg-surface-card border border-surface-border text-[#4B5563] dark:text-surface-muted hover:border-teal hover:text-ink'
                }`}
              >
                {p}
              </button>
            ))}

            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              aria-label="Go to next page"
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          </nav>
        )}
      </section>
    </div>
  );
}

export default TasksPage;
