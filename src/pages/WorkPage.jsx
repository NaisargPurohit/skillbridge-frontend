import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { Stepper } from '../components/ui/Stepper.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ScopeCardPreview } from '../features/tasks/index.js';
import { normalizeProjectStatus, isCompleted, PROJECT_STATUS } from '../lib/projectStatus.js';
import { getTaskTitle } from '../lib/taskHelpers.js';
import {
  SubmissionHistory,
  SubmitWorkForm,
  TwoWayFeedback,
  StakePanel,
} from '../features/work/index.js';
import {
  ArrowLeft,
  AlertCircle,
  RotateCcw,
  Clock,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  { label: 'Applied', description: 'Application received' },
  { label: 'Assigned', description: 'Assigned to student' },
  { label: 'Submitted', description: 'Under requester review' },
  { label: 'Revision', description: 'Adjustments requested' },
  { label: 'Accepted', description: 'Verified & completed' },
];

function mapStatusToStep(status, currentStep) {
  if (typeof currentStep === 'number') return currentStep;
  const s = normalizeProjectStatus(status);
  switch (s) {
    case PROJECT_STATUS.PUBLISHED:
      return 0;
    case PROJECT_STATUS.ASSIGNED:
      return 1;
    case PROJECT_STATUS.SUBMITTED:
      return 2;
    case PROJECT_STATUS.REVISION:
      return 3;
    case PROJECT_STATUS.ACCEPTED:
    case PROJECT_STATUS.CLOSED:
      return 4;
    default:
      return 1;
  }
}

export function WorkPage() {
  const { projectId } = useParams();

  const {
    data: workData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.work.project(projectId),
    queryFn: async () => {
      const [projectRes, submissionsRes, feedbackRes, stakesRes] = await Promise.all([
        apiClient.get(`/api/projects/${encodeURIComponent(projectId)}`),
        apiClient.get(`/api/projects/${encodeURIComponent(projectId)}/submissions`).catch(() => ({ data: [] })),
        apiClient.get(`/api/projects/${encodeURIComponent(projectId)}/feedback`).catch(() => ({ data: null })),
        apiClient.get('/api/stakes/me').catch(() => ({ data: [] })),
      ]);
      const project = projectRes?.data ?? projectRes;
      const submissions = submissionsRes?.data ?? (Array.isArray(submissionsRes) ? submissionsRes : []);
      const feedback = feedbackRes?.data ?? feedbackRes ?? { status: 'not_started' };
      const stakesList = stakesRes?.items || stakesRes?.stakes || (Array.isArray(stakesRes) ? stakesRes : (stakesRes?.data ?? []));
      const stake = Array.isArray(stakesList) ? stakesList.find((s) => s.projectId === projectId || s.taskId === projectId) : null;
      return {
        project,
        submissions: Array.isArray(submissions) ? submissions : [],
        feedback,
        stake: stake || project?.stake || null,
      };
    },
    staleTime: 1000 * 30,
  });

  // Query student stakes for paid task verification
  const { data: stakesData } = useQuery({
    queryKey: queryKeys.stakes.me,
    queryFn: async () => {
      const res = await apiClient.get('/api/stakes/me');
      return res?.data ?? res;
    },
    staleTime: 1000 * 60,
  });

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading workspace..."
        className="mx-auto max-w-5xl space-y-8"
        data-testid="work-page-loading"
      >
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-20 w-full rounded-card" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-48 w-full rounded-card" />
            <Skeleton className="h-64 w-full rounded-card" />
          </div>
          <div>
            <Skeleton className="h-96 w-full rounded-card" />
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl space-y-6" data-testid="work-page-error">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div
          role="alert"
          className="rounded-card border border-danger/30 bg-danger/10 p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-6 w-6 text-danger dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-danger dark:text-red-400">Failed to load work workspace</h2>
              <p className="text-xs text-surface-heading mt-0.5">
                {error?.message || 'Could not retrieve workspace information.'}
              </p>
            </div>
          </div>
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
    );
  }

  const project = workData?.project;

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl py-12 text-center" data-testid="work-page-not-found">
        <EmptyState
          titleLevel="h1"
          title="Task Workspace Not Found"
          description="The requested micro-task does not exist or has not been assigned to you."
          action={
            <Link to="/dashboard">
              <Button variant="primary">Return to Dashboard</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const submissions = workData?.submissions || [];
  const feedback = workData?.feedback || { status: 'not_started' };

  // Derive workspace status from submissions and feedback if backend project object is open
  let effectiveStatus = project.status;
  const normProjectStatus = normalizeProjectStatus(effectiveStatus);
  if (!effectiveStatus || normProjectStatus === PROJECT_STATUS.PUBLISHED) {
    if (
      feedback?.revealed ||
      feedback?.isRevealed ||
      feedback?.status === 'revealed' ||
      feedback?.status === 'waiting_for_other' ||
      feedback?.studentReview ||
      submissions.some((s) => s.status === 'accepted')
    ) {
      effectiveStatus = PROJECT_STATUS.ACCEPTED;
    } else if (submissions.some((s) => s.status === 'revision_requested')) {
      effectiveStatus = PROJECT_STATUS.REVISION;
    } else if (submissions.some((s) => s.status === 'submitted')) {
      effectiveStatus = PROJECT_STATUS.SUBMITTED;
    } else {
      effectiveStatus = PROJECT_STATUS.ASSIGNED;
    }
  }

  const resolvedProjectId = project?.id || project?._id || projectId;
  const currentStep = mapStatusToStep(effectiveStatus, project.currentStep);
  const isAccepted = isCompleted(effectiveStatus) || effectiveStatus === 'accepted';
  const isSubmissionActive = !isAccepted;

  // Find associated stake
  const matchingStake =
    workData?.stake ||
    stakesData?.stakes?.find((s) => s.taskId === resolvedProjectId) ||
    null;

  // Normalized task shape for ScopeCardPreview
  const normalizedScopeTask = {
    title: getTaskTitle(project),
    sdg:
      typeof project.sdg === 'object' && project.sdg !== null
        ? project.sdg
        : {
            number: project.sdg || 12,
            name: project.sdgName || 'Responsible Consumption',
            label: `SDG ${project.sdg || 12}: ${project.sdgName || 'Responsible Consumption'}`,
          },
    deliverable: project.deliverable,
    criteria: project.criteria || [],
    skills: project.skills || [],
    effort: project.effort || `${project.estimatedHours || 3} hours`,
    dueDate: project.dueDate,
    compensation: project.compensation,
    rewardCoins: project.rewardCoins || 20,
    revisionLimit: project.revisionLimit || 2,
    organization: project.organization,
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8" data-testid="work-page">
      {/* Top Breadcrumb / Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant={isAccepted ? 'teal' : 'neutral'} size="sm">
            {effectiveStatus.replace('_', ' ').toUpperCase()}
          </Badge>
          <Link
            to={`/tasks/${resolvedProjectId}`}
            className="text-xs text-[#4B5563] dark:text-surface-muted hover:text-teal hover:underline hidden sm:inline"
          >
            View Public Listing
          </Link>
        </div>
      </div>

      {/* 1. Header & Single H1 */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-text">
              Student Workspace
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
              Work Workspace: {getTaskTitle(project)}
            </h1>
            <p className="mt-1 text-sm text-[#4B5563] dark:text-surface-muted">
              Organised by <strong className="text-surface-heading">{project.organization}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.dueDate && (
              <span className="inline-flex items-center gap-1.5 rounded-chip border border-surface-border bg-surface-mutedBg px-3 py-1 text-xs font-medium text-[#4B5563] dark:text-surface-muted">
                <Clock className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                <span>
                  Due {new Date(project.dueDate).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Stepper: Progress Tracker */}
        <div className="border-t border-surface-border pt-4" data-testid="work-status-stepper">
          <Stepper
            steps={WORKFLOW_STEPS}
            currentStep={currentStep}
            ariaLabel="Work delivery progress steps"
            variant="light"
          />
        </div>
      </div>

      {/* 2. Paid Task Commitment Stake Panel (if Paid task) */}
      <StakePanel stake={matchingStake} compensation={project.compensation} />

      {/* 3. Main Workspace Grid: Scope Card + Work Area */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left 2 Cols: Submissions History & Active Form / Feedback */}
        <div className="space-y-8 lg:col-span-2">
          {/* Submission History */}
          <SubmissionHistory
            submissions={submissions}
            revisionsUsed={project.revisionsUsed}
            revisionLimit={project.revisionLimit}
          />

          {/* Submit Work Form (Active when task is assigned or revision requested) */}
          {isSubmissionActive && (
            <SubmitWorkForm
              projectId={resolvedProjectId}
              dueDate={project.dueDate}
              revisionsUsed={project.revisionsUsed}
              revisionLimit={project.revisionLimit}
              status={effectiveStatus}
              onSuccess={() => refetch()}
            />
          )}

          {/* Two-Way Feedback Form (Active when task is accepted) */}
          {isAccepted && (
            <TwoWayFeedback
              projectId={resolvedProjectId}
              feedback={feedback}
              taskAccepted={isAccepted}
              onSuccess={() => refetch()}
            />
          )}
        </div>

        {/* Right 1 Col: Read-Only Scope Clarity Card Preview */}
        <div className="space-y-6">
          <div className="sticky top-6 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-surface-heading mb-1">
                Scope Clarity Card
              </h2>
              <p className="text-xs text-[#4B5563] dark:text-surface-muted">
                Locked baseline agreed upon by you and the organisation.
              </p>
            </div>

            <div data-testid="scope-card-container">
              <ScopeCardPreview
                task={normalizedScopeTask}
                headingLevel="h3"
                compact={true}
                showStamp={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WorkPage;
