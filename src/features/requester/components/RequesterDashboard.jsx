import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { requesterApi } from '../api/requesterApi.js';
import { Card } from '../../../components/ui/Card.jsx';
import { StatCard } from '../../../components/ui/StatCard.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { useToast } from '../../../components/ui/Toast.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { EmptyState } from '../../../components/ui/EmptyState.jsx';
import { normalizeProjectStatus, PROJECT_STATUS } from '../../../lib/projectStatus.js';
import { getTaskTitle } from '../../../lib/taskHelpers.js';
import {
  Briefcase,
  Users,
  Clock,
  CheckCircle2,
  PlusCircle,
  Building2,
  AlertTriangle,
  ArrowRight,
  FileEdit,
  MessageSquare,
  Trash2,
} from 'lucide-react';

/**
 * RequesterDashboard renders the primary management view for campus organisations.
 * Consumes GET /api/dashboard/requester to present tasks by lifecycle status,
 * applicant counts, active review queues, and organisation verification states.
 */
export function RequesterDashboard() {
  const [deleteDraftTarget, setDeleteDraftTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const toast = useToast();
  const queryClient = useQueryClient();

  const deleteDraftMutation = useMutation({
    mutationFn: (projectId) => requesterApi.deleteDraftProject(projectId),
    onSuccess: () => {
      toast.success('Draft project deleted permanently.');
      setDeleteDraftTarget(null);
      setDeleteError('');
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
    },
    onError: (err) => {
      if (err?.code === 'CANNOT_DELETE_NON_DRAFT') {
        setDeleteError('Only draft tasks can be deleted. Published tasks cannot be deleted.');
      } else {
        setDeleteError(err?.message || 'Failed to delete draft.');
      }
    },
  });

  const {
    data: dashboardData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['requester-dashboard'],
    queryFn: async () => {
      const res = await requesterApi.getDashboard();
      return res || null;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="requester-dashboard-loading">
        <Skeleton className="h-28 w-full rounded-card" />
        <div className="grid gap-4 sm:grid-cols-4">
          <Skeleton className="h-24 w-full rounded-card" />
          <Skeleton className="h-24 w-full rounded-card" />
          <Skeleton className="h-24 w-full rounded-card" />
          <Skeleton className="h-24 w-full rounded-card" />
        </div>
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-card border border-danger/20 bg-danger/5 p-6 text-center"
      >
        <p className="font-body text-sm font-medium text-danger dark:text-red-400">
          {error?.message || 'Failed to load requester dashboard.'}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  const org = dashboardData?.organisation;
  const metrics = dashboardData?.metrics || {
    activeTasks: 0,
    totalApplicants: 0,
    pendingReviews: 0,
    completedTasks: 0,
  };
  const tasksByStatus = dashboardData?.tasksByStatus || [];
  const activeTasks = dashboardData?.activeTasks || [];
  const reviewQueue = dashboardData?.reviewQueue || [];
  const feedbackToGive = dashboardData?.feedbackToGive || [];

  const orgStatus = org?.status || 'pending';

  return (
    <div className="space-y-8" data-testid="requester-dashboard">
      {/* 1. Header Banner with Actions */}
      <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
                Requester Hub
              </h1>
              <Badge variant="teal" size="sm">
                Organisation Host
              </Badge>
            </div>
            <p className="font-body text-sm text-[#4B5563] dark:text-surface-muted mt-1.5">
              Manage {org?.name || 'your campus organisation'}&apos;s micro-tasks, review student deliverables, and evaluate applicants.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/requester/organisation">
              <Button variant="outline" size="sm" leftIcon={<Building2 className="h-4 w-4" />}>
                Organisation Settings
              </Button>
            </Link>

            <Link to="/requester/tasks/new">
              <Button variant="primary" size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
                Post New Task
              </Button>
            </Link>
          </div>
        </div>

        {/* Organisation Verification Banner */}
        <div className="mt-6 border-t border-surface-border pt-4">
          {orgStatus === 'verified' && (
            <div className="flex items-center justify-between rounded-chip border border-leaf/30 bg-leaf/10 px-4 py-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-[#166534] dark:text-[#15803d] dark:text-green-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Verified Organisation: {org?.name}</span>
              </div>
              <Link to="/requester/organisation" className="font-semibold text-brand-text hover:underline">
                View Profile &rarr;
              </Link>
            </div>
          )}

          {orgStatus === 'pending' && (
            <div className="flex items-center justify-between rounded-chip border border-amber/35 bg-amber/15 px-4 py-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-amber-900">
                <Clock className="h-4 w-4 shrink-0" />
                <span>Verification Pending: {org?.name} is under moderator review.</span>
              </div>
              <Link to="/requester/organisation" className="font-semibold text-amber-900 hover:underline">
                View Details &rarr;
              </Link>
            </div>
          )}

          {orgStatus === 'rejected' && (
            <div className="flex items-center justify-between rounded-chip border border-danger/30 bg-danger/10 px-4 py-2 text-xs">
              <div className="flex items-center gap-2 font-semibold text-danger dark:text-red-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Verification Rejected: {org?.rejectionReason || 'Requires revisions.'}</span>
              </div>
              <Link to="/requester/organisation" className="font-bold text-danger dark:text-red-400 hover:underline">
                Update &amp; Resubmit &rarr;
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 2. Metrics Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard
          label="Active Tasks"
          value={metrics.activeTasks}
          icon={<Briefcase className="h-5 w-5 text-brand-text" />}
          description="Open or in progress"
        />

        <StatCard
          label="Pending Applicants"
          value={metrics.totalApplicants}
          icon={<Users className="h-5 w-5 text-brand-text" />}
          description="Awaiting review"
        />

        <StatCard
          label="Submissions to Review"
          value={metrics.pendingReviews}
          icon={<Clock className="h-5 w-5 text-amber" />}
          description="Student deliveries"
        />

        <StatCard
          label="Approved Impact"
          value={metrics.completedTasks}
          icon={<CheckCircle2 className="h-5 w-5 text-[#15803d] dark:text-green-400" />}
          description="Completed tasks"
        />
      </div>

      {/* 3. Review Queue & Feedback to Give */}
      {(reviewQueue.length > 0 || feedbackToGive.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Review Queue */}
          {reviewQueue.length > 0 && (
            <Card className="border border-amber/30 bg-amber/5 p-5 shadow-soft">
              <div className="flex items-center justify-between border-b border-amber/20 pb-3 mb-3">
                <h2 className="font-display text-sm font-bold text-surface-heading flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-900" />
                  Submissions Awaiting Your Review ({reviewQueue.length})
                </h2>
              </div>

              <div className="space-y-3">
                {reviewQueue.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-card border border-amber/20 bg-surface-card p-3.5 text-xs shadow-soft"
                  >
                    <div>
                      <h3 className="font-display font-bold text-surface-heading">{item.taskTitle}</h3>
                      <p className="text-surface-muted mt-0.5">
                        Submitted by {item.student?.name} &bull; Revision {item.revisionsUsed} of {item.revisionLimit}
                      </p>
                    </div>

                    <Link to={`/requester/tasks/${item.taskId}/review`}>
                      <Button variant="primary" size="xs">
                        Review Deliverable
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Feedback to Give */}
          {feedbackToGive.length > 0 && (
            <Card className="border border-teal/25 bg-brand-soft p-5 shadow-soft">
              <div className="flex items-center justify-between border-b border-surface-border pb-3 mb-3">
                <h2 className="font-display text-sm font-bold text-surface-heading flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-brand-text" />
                  Leave Student Feedback ({feedbackToGive.length})
                </h2>
              </div>

              <div className="space-y-3">
                {feedbackToGive.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-card border border-surface-border bg-surface-card p-3.5 text-xs shadow-soft"
                  >
                    <div>
                      <h3 className="font-display font-bold text-surface-heading">{item.taskTitle}</h3>
                      <p className="text-surface-muted mt-0.5">
                        Accepted for {item.student?.name} &bull; Double-blind review pending
                      </p>
                    </div>

                    <Link to={`/requester/tasks/${item.taskId}/review`}>
                      <Button variant="outline" size="xs">
                        Give Feedback
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* 4. Active Task Postings List */}
      <Card className="border border-surface-border bg-surface-card p-6 shadow-soft sm:p-7 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-border pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-surface-heading">Active Task Postings</h2>
            <p className="font-body text-xs text-surface-muted mt-0.5">
              Tasks created by your team, applicant status, and workflow links.
            </p>
          </div>

          {/* Task Status Pills */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {tasksByStatus.map((t) => (
              <span
                key={t.status}
                className="rounded-chip bg-surface-page px-2.5 py-1 text-[11px] font-semibold text-surface-heading"
              >
                {t.label}: <strong className="text-brand-text font-bold">{t.count}</strong>
              </span>
            ))}
          </div>
        </div>

        {activeTasks.length === 0 ? (
          <EmptyState
            title="No tasks posted yet"
            description="Create your first Scope Clarity Card to start matching with qualified campus students."
            action={
              <Link to="/requester/tasks/new">
                <Button variant="primary" size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
                  Create First Task
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3.5" data-testid="active-tasks-list">
            {activeTasks.map((task) => {
              const normStatus = normalizeProjectStatus(task.status);
              const statusBadgeVariant =
                normStatus === PROJECT_STATUS.PUBLISHED
                  ? 'teal'
                  : normStatus === PROJECT_STATUS.ASSIGNED
                  ? 'teal'
                  : normStatus === PROJECT_STATUS.SUBMITTED
                  ? 'amber'
                  : normStatus === PROJECT_STATUS.ACCEPTED || normStatus === PROJECT_STATUS.CLOSED
                  ? 'leaf'
                  : 'sand';

              return (
                <div
                  key={task.id}
                  className="flex flex-col gap-3 rounded-card border border-surface-border bg-surface-mutedBg p-4 transition-all duration-micro hover:border-teal/30 hover:bg-surface-mutedBg sm:flex-row sm:items-center sm:justify-between"
                  data-testid={`task-row-${task.id}`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm font-bold text-surface-heading">{getTaskTitle(task)}</h3>
                      <Badge variant={statusBadgeVariant} size="sm" className="capitalize">
                        {String(normStatus || task.status || '').replace('_', ' ')}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-surface-muted">
                      {task.assignedStudent ? (
                        <span>
                          Assigned to: <strong className="text-surface-heading">{task.assignedStudent.name}</strong>
                        </span>
                      ) : (
                        <span>
                          Applicants:{' '}
                          <strong className="text-brand-text">{task.applicantsCount}</strong>
                        </span>
                      )}
                      <span>&bull;</span>
                      <span>Effort: {task.effort}</span>
                      <span>&bull;</span>
                      <span>Due: {task.dueDate}</span>
                      <span>&bull;</span>
                      <span>
                        {task.compensation === 'Paid'
                          ? `$${task.paidAmount} (paid by college outside app)`
                          : 'Volunteer'}
                      </span>
                    </div>
                  </div>

                  {/* Task Row Actions */}
                  <div className="flex items-center gap-2">
                    {normStatus === PROJECT_STATUS.PUBLISHED && (
                      <Link to={`/requester/tasks/${task.id}/applicants`}>
                        <Button variant="primary" size="xs" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                          Applicants ({task.applicantsCount})
                        </Button>
                      </Link>
                    )}

                    {(normStatus === PROJECT_STATUS.SUBMITTED || normStatus === PROJECT_STATUS.ASSIGNED || normStatus === PROJECT_STATUS.REVISION) && (
                      <Link to={`/requester/tasks/${task.id}/review`}>
                        <Button variant="outline" size="xs" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                          {normStatus === PROJECT_STATUS.SUBMITTED ? 'Review Submission' : 'Track Progress'}
                        </Button>
                      </Link>
                    )}

                    {normStatus === PROJECT_STATUS.DRAFT && (
                      <div className="flex items-center gap-2">
                        <Link to="/requester/tasks/new">
                          <Button variant="outline" size="xs" leftIcon={<FileEdit className="h-3.5 w-3.5" />}>
                            Continue Draft
                          </Button>
                        </Link>
                        <Button
                          variant="danger"
                          size="xs"
                          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                          onClick={() => {
                            setDeleteDraftTarget(task);
                            setDeleteError('');
                          }}
                          data-testid={`delete-draft-btn-${task.id}`}
                        >
                          Delete Draft
                        </Button>
                      </div>
                    )}

                    {(normStatus === PROJECT_STATUS.ACCEPTED || normStatus === PROJECT_STATUS.CLOSED) && (
                      <Link to={`/requester/tasks/${task.id}/review`}>
                        <Button variant="outline" size="xs">
                          View Work History
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Delete Draft Confirmation Dialog */}
      <Dialog
        isOpen={Boolean(deleteDraftTarget)}
        onClose={() => {
          setDeleteDraftTarget(null);
          setDeleteError('');
        }}
        title="Delete Draft Task"
        description="Permanently remove draft project"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#4B5563] dark:text-surface-muted">
            Are you sure you want to permanently delete draft project{' '}
            <strong className="text-surface-heading">{deleteDraftTarget?.title}</strong>?
          </p>
          <p className="text-xs text-[#4B5563] dark:text-surface-muted">
            This action cannot be undone. All draft Scope Clarity Card details will be removed.
          </p>

          {deleteError && (
            <div role="alert" className="rounded-md border border-danger/30 bg-danger/10 p-3 text-xs text-danger dark:text-red-400 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{deleteError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDeleteDraftTarget(null);
                setDeleteError('');
              }}
              disabled={deleteDraftMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => deleteDraftMutation.mutate(deleteDraftTarget.id)}
              isLoading={deleteDraftMutation.isPending}
              data-testid="confirm-delete-draft-btn"
            >
              Delete Draft
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default RequesterDashboard;

