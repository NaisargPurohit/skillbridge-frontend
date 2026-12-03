import React, { useState, useEffect, useRef, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/api/query.js';
import { apiClient } from '../lib/api/client.js';
import {
  ScopeCardPreview,
  ApplyTaskDialog,
  popFlipState,
  formatDueDate,
  formatCompensationLabel,
  getEarlyAccessCountdown,
  tasksApi,
} from '../features/tasks/index.js';
import { isOpenForApplications, isAssigned as isStatusAssigned } from '../lib/projectStatus.js';
import { getTaskTitle } from '../lib/taskHelpers.js';
import { ProgressRing } from '../components/ui/ProgressRing.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { AuthContext } from '../features/auth/AuthContext.jsx';
import { MatchBreakdownPanel } from '../features/premium/index.js';
import { ReportDialog } from '../components/ui/ReportDialog.jsx';
import { getFlip, gsap } from '../lib/gsap/register.js';
import {
  ArrowLeft,
  CheckCircle2,
  Building2,
  AlertCircle,
  Sparkles,
  Lock,
  Coins,
  ShieldCheck,
  Send,
  Briefcase,
  Flag,
} from 'lucide-react';

/**
 * TaskDetailPage (/tasks/:id)
 *
 * Detailed view of a verified micro-task featuring:
 * - GSAP Flip transition on entrance (with plain fade fallback under reduced motion/slow navigation)
 * - Complete read-only Scope Clarity Card (reusing ScopeCardPreview)
 * - Match preview section with ProgressRing and plain-language match rationale
 * - Server-state bound Apply button and application dialog
 * - Absolute omission of applicant data on student screens
 */
export function TaskDetailPage() {
  const { id } = useParams();
  const authContext = useContext(AuthContext);
  const user = authContext?.user || null;
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [localApplied, setLocalApplied] = useState(false);
  const containerRef = useRef(null);
  const scopeCardRef = useRef(null);

  const { data: task, isLoading, error } = useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => tasksApi.getTask(id),
  });

  const isStudent = !user?.role || user?.role === 'student';
  const isPremium = Boolean(user?.isPremium);

  const { data: studentDash } = useQuery({
    queryKey: queryKeys.dashboard.student,
    queryFn: async () => {
      const res = await apiClient.get('/api/dashboard/student');
      return res?.data ?? res;
    },
    enabled: Boolean(isStudent && user),
    staleTime: 10000,
  });

  const { data: matchLite } = useQuery({
    queryKey: ['projects', id, 'match'],
    queryFn: () => tasksApi.getProjectMatch(id),
    enabled: Boolean(id && isStudent),
    retry: false,
  });

  const { data: matchFull } = useQuery({
    queryKey: ['projects', id, 'match-full'],
    queryFn: () => tasksApi.getProjectMatchFull(id),
    enabled: Boolean(id && isStudent && isPremium),
    retry: false,
  });

  // Entrance motion: GSAP Flip with plain fade fallback
  useEffect(() => {
    if (isLoading || !task) return;

    const isReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const isJSDOM = typeof navigator !== 'undefined' && navigator.userAgent?.includes('jsdom');
    const flipState = popFlipState(id);

    if (isJSDOM || isReduced || !flipState || !scopeCardRef.current) {
      // Plain fade fallback under reduced motion, JSDOM, or slow navigation
      if (containerRef.current) {
        gsap.fromTo(
          containerRef.current,
          { opacity: isJSDOM ? 1 : 0 },
          { opacity: 1, duration: isJSDOM || isReduced ? 0 : 0.25, ease: 'power2.out' }
        );
      }
      return;
    }

    // Run GSAP Flip animation
    getFlip().then((Flip) => {
      if (Flip && scopeCardRef.current) {
        Flip.from(flipState, {
          targets: scopeCardRef.current,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'all', // Restores clean DOM styles for keyboard focus and layout
        });
      }
    });
  }, [id, isLoading, task]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-3 py-4 sm:px-6">
        <Skeleton className="h-6 w-32 rounded-card" />
        <Skeleton className="h-8 w-3/4 rounded-card" />
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="rounded-card border border-danger/25 bg-surface-card p-8 shadow-soft">
          <AlertCircle className="mx-auto h-12 w-12 text-danger dark:text-red-400" aria-hidden="true" />
          <h1 className="mt-3 font-display text-xl font-bold text-surface-heading">Task Not Found</h1>
          <p className="mt-2 text-xs sm:text-sm text-[#4B5563] dark:text-surface-muted">
            The requested micro-task could not be found, or you do not have permission to view it.
          </p>
          <div className="mt-6">
            <Link to="/tasks">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to all tasks
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Normalize task shape for ScopeCardPreview
  const normalizedScopeTask = {
    title: getTaskTitle(task),
    sdg: task.sdg || { number: 12, name: 'Responsible Consumption', label: 'SDG 12: Responsible Consumption' },
    deliverable: task.deliverable || (Array.isArray(task.deliverables) ? task.deliverables.join('; ') : task.description),
    criteria: Array.isArray(task.criteria)
      ? task.criteria.map((c, i) => (typeof c === 'string' ? { id: `crit-${i}`, text: c } : c))
      : (task.requirements || []).map((r, i) => ({ id: `req-${i}`, text: r })),
    skills: Array.isArray(task.skills)
      ? task.skills.map((s) => (typeof s === 'string' ? { name: s, level: 'Level 2' } : s))
      : (task.tags || []).map((t) => ({ name: t, level: 'Level 2' })),
    effort: task.effort || `${task.estimatedHours || 3} hours`,
    dueDate: formatDueDate(task.dueDate),
    compensation: formatCompensationLabel(task),
    revisionLimit: String(task.revisionLimit || 2),
    isGreen: Boolean(task.isGreenTask || task.isGreen),
  };

  const isOpen = isOpenForApplications(task.status);
  const isAssigned = isStatusAssigned(task.status) || !isOpen;
  const isAssignedToMe = Boolean(
    task.isAssignedToMe ||
    (isAssigned && Boolean(user?.id) && (task.assignedStudentId === user.id || task.assigneeId === user.id))
  );
  const isAppliedInDash = Boolean(
    studentDash?.applications?.some(
      (a) =>
        a.taskId === id ||
        a.projectId === id ||
        a.task?._id === id ||
        a.task?.id === id ||
        a.task === id
    )
  );
  const hasApplied = Boolean(task.applied || localApplied || isAppliedInDash);
  const isEarlyLocked = Boolean(task.earlyAccess && task.lockedForStudent);
  const matchPercentage = matchFull?.total ?? matchLite?.total ?? task.matchPercentage ?? task.matchScore ?? 85;
  const effectiveMatchReason = matchLite?.reason ?? task.matchReason ?? null;
  const isPaid = task.compensation === 'Paid';

  return (
    <div
      ref={containerRef}
      className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-6"
    >
      {/* Top Navigation & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to tasks</span>
        </Link>

        <div className="flex items-center gap-3">
          {task.earlyAccess && (
            <span className="inline-flex items-center gap-1 rounded-chip border border-amber/40 bg-amber/20 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber" />
              <span>Early Access • {getEarlyAccessCountdown(task.earlyAccessUntil)}</span>
            </span>
          )}

          <Button
            variant="ghost"
            size="xs"
            onClick={() => setIsReportDialogOpen(true)}
            className="text-[#4B5563] dark:text-surface-muted hover:text-danger gap-1.5"
            leftIcon={<Flag className="h-3.5 w-3.5" aria-hidden="true" />}
            aria-label="Report this task"
            data-testid="report-task-btn"
          >
            Report
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Scope Clarity Card + Right Match & Apply Sidebar */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Scope Clarity Card (Real read-only view) */}
        <div ref={scopeCardRef} className="lg:col-span-2 space-y-4">
          <ScopeCardPreview
            task={normalizedScopeTask}
            showStamp={true}
            reduced={false}
            headingLevel="h1"
            className="border-surface-border"
          />
        </div>

        {/* Right 1 Col: Match Preview, Requester Info & Action */}
        <div className="space-y-4">
          {/* Match Preview Card */}
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <h2 className="font-display text-base font-bold text-surface-heading">
                Your Match Preview
              </h2>
              <span className="text-[11px] font-semibold text-brand-text bg-brand-soft px-2 py-0.5 rounded-chip">
                AI Analysis
              </span>
            </div>

            <div className="flex items-center gap-3.5 pt-1">
              <div className="shrink-0">
                <ProgressRing
                  value={matchPercentage}
                  size={64}
                  strokeWidth={6}
                  colorClass="text-brand-text"
                  label="Match Percentage"
                />
              </div>

              <div className="min-w-0">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                  Alignment Score
                </span>
                <p className="font-display text-xl font-bold text-surface-heading">
                  {matchPercentage}% Match
                </p>
              </div>
            </div>

            {effectiveMatchReason && (
              <p
                data-testid="detail-match-reason"
                className="rounded-card border border-surface-border bg-surface-mutedBg p-3 font-body text-xs text-surface-text italic leading-relaxed"
              >
                &ldquo;{effectiveMatchReason}&rdquo;
              </p>
            )}

            <div className="pt-2 text-xs text-[#4B5563] dark:text-surface-muted leading-relaxed">
              Based on your skills profile, relevant coursework, and SDG interests.
            </div>

            {/* Premium Full Match Breakdown */}
            <MatchBreakdownPanel
              task={task}
              isPremium={isPremium}
              matchData={matchLite}
              matchFullData={matchFull}
            />
          </div>

          {/* Requester & Organisation Card (NEVER shows applicant data) */}
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
              Campus Organisation
            </h3>

            <div className="flex items-center gap-3">
              {task.requester?.avatarUrl ? (
                <img
                  src={task.requester.avatarUrl}
                  alt=""
                  className="h-11 w-11 rounded-full border border-surface-border object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft text-brand-text">
                  <Building2 className="h-5 w-5" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-surface-heading truncate">
                    {task.requester?.organization || task.organization || 'Verified Campus Organisation'}
                  </span>
                  <span title="Verified Campus Organisation" className="inline-flex items-center text-brand-text shrink-0">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="sr-only">Verified Campus Organisation</span>
                  </span>
                </div>
                <p className="text-xs text-[#4B5563] dark:text-surface-muted truncate">
                  {task.requester?.name || 'Faculty & Staff Coordinator'}
                </p>
              </div>
            </div>

            <div className="border-t border-surface-border pt-2 text-xs text-[#4B5563] dark:text-surface-muted flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand-text shrink-0" />
              <span>Verified fixed-scope micro-task</span>
            </div>
          </div>

          {/* Action Box with Apply Button reflecting server state */}
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3">
            {isPaid && (
              <div className="flex items-start gap-2 rounded-card border border-amber/30 bg-amber/15 p-2.5 text-xs text-amber-950">
                <Coins className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                <span>
                  This uses a 30-coin stake that is returned if you are not selected.
                </span>
              </div>
            )}

            {isAssignedToMe ? (
              <Link to={`/work/${task.id}`} className="block w-full">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-center"
                  data-testid="open-workspace-btn"
                  leftIcon={<Briefcase className="h-4 w-4" />}
                >
                  Open Work Workspace
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                size="lg"
                className="w-full justify-center"
                data-testid="apply-task-button"
                disabled={isAssigned || hasApplied || isEarlyLocked}
                onClick={() => setIsApplyDialogOpen(true)}
                leftIcon={
                  hasApplied ? (
                    <CheckCircle2 className="h-4 w-4 text-teal-soft" />
                  ) : isEarlyLocked ? (
                    <Lock className="h-4 w-4" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )
                }
              >
                {hasApplied
                  ? 'Applied'
                  : isAssigned
                  ? (isStatusAssigned(task.status) ? 'Task Assigned' : 'Not Open')
                  : isEarlyLocked
                  ? 'Early Access (Premium)'
                  : 'Apply for Task'}
              </Button>
            )}

            <p className="text-center text-[11px] text-[#4B5563] dark:text-surface-muted leading-tight">
              {isAssignedToMe
                ? 'You are assigned to this task. Manage deliverables and submit work in your workspace.'
                : hasApplied
                ? 'Your application is under review by the organisation.'
                : isAssigned
                ? (isStatusAssigned(task.status) ? 'This task has already been assigned to another student.' : 'This task is not open for applications.')
                : 'No resume needed. Just submit a brief note on your experience.'}
            </p>
          </div>
        </div>
      </div>

      {/* Apply Task Dialog */}
      <ApplyTaskDialog
        isOpen={isApplyDialogOpen}
        onClose={() => setIsApplyDialogOpen(false)}
        task={task}
        onSuccess={() => {
          setLocalApplied(true);
          setIsApplyDialogOpen(false);
        }}
      />

      {/* Report Task Dialog */}
      <ReportDialog
        isOpen={isReportDialogOpen}
        onClose={() => setIsReportDialogOpen(false)}
        targetType="project"
        targetId={task.id}
        targetTitle={getTaskTitle(task)}
      />
    </div>
  );
}

export default TaskDetailPage;
