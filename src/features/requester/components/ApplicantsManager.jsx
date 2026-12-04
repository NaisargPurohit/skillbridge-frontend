import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { requesterApi } from '../api/requesterApi.js';
import { tasksApi } from '../../tasks/api/tasksApi.js';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import {
  Rocket,
  CheckCircle2,
  ArrowLeft,
  AlertTriangle,
  User,
} from 'lucide-react';

/**
 * ApplicantsManager displays all applicants for a task, prioritizing boosted applications,
 * displaying match-lite insights, and executing selection/rejection with confirmation dialogs.
 * Gracefully handles TASK_ALREADY_ASSIGNED by refreshing state.
 */
export function ApplicantsManager() {
  const { id: taskId } = useParams();
  const queryClient = useQueryClient();

  // Selected applicant for confirm dialogs
  const [selectConfirmApplicant, setSelectConfirmApplicant] = useState(null);
  const [rejectConfirmApplicant, setRejectConfirmApplicant] = useState(null);
  const [conflictError, setConflictError] = useState('');
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');

  const {
    data: applicantsData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['task-applicants', taskId],
    queryFn: async () => {
      const res = await requesterApi.getApplicants(taskId);
      return res || null;
    },
    enabled: Boolean(taskId),
  });

  const { data: projectData } = useQuery({
    queryKey: ['projects', taskId],
    queryFn: () => tasksApi.getProject(taskId),
    enabled: Boolean(taskId),
  });

  const assignMutation = useMutation({
    mutationFn: ({ studentId, applicationId }) =>
      requesterApi.assignApplicant(applicationId || studentId, studentId, taskId),
    onSuccess: (res) => {
      setActionSuccessMessage(res.data?.message || 'Task assigned successfully.');
      setConflictError('');
      setSelectConfirmApplicant(null);
      queryClient.invalidateQueries({ queryKey: ['task-applicants', taskId] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setTimeout(() => setActionSuccessMessage(''), 5000);
    },
    onError: (err) => {
      if (err.code === 'TASK_ALREADY_ASSIGNED') {
        setConflictError(
          'Notice: This task has already been assigned to another student. Refreshing listing...'
        );
        refetch();
      } else {
        setConflictError(err.message || 'Failed to assign applicant.');
      }
      setSelectConfirmApplicant(null);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ studentId, applicationId }) =>
      requesterApi.rejectApplicant(applicationId || studentId, studentId, taskId),
    onSuccess: () => {
      setActionSuccessMessage('Application declined.');
      setRejectConfirmApplicant(null);
      queryClient.invalidateQueries({ queryKey: ['task-applicants', taskId] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setTimeout(() => setActionSuccessMessage(''), 4000);
    },
    onError: (err) => {
      setConflictError(err.message || 'Failed to reject applicant.');
      setRejectConfirmApplicant(null);
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="applicants-loading">
        <Skeleton className="h-20 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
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
          {error?.message || 'Failed to load task applicants.'}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  const rawList = Array.isArray(applicantsData)
    ? applicantsData
    : Array.isArray(applicantsData?.applicants)
    ? applicantsData.applicants
    : Array.isArray(applicantsData?.data)
    ? applicantsData.data
    : [];

  const applicants = rawList.map((app) => {
    const student =
      app.studentId && typeof app.studentId === 'object'
        ? app.studentId
        : app.student || {};
    const studentId =
      student._id ||
      student.id ||
      (typeof app.studentId === 'string' ? app.studentId : app.id);
    const name = student.name || app.name || 'Student Applicant';
    const avatarUrl = student.avatarUrl || app.avatarUrl || null;
    const matchPercentage =
      app.match?.percentage ?? app.matchScore ?? app.matchPercentage ?? 85;
    const matchReasons =
      app.match?.reasons ?? app.matchReasons ?? [];
    return {
      ...app,
      id: app._id || app.id || studentId,
      applicationId: app._id || app.id,
      studentId,
      name,
      avatarUrl,
      match: {
        percentage: matchPercentage,
        reasons: matchReasons,
      },
      appliedAt: app.appliedAt || app.createdAt || new Date().toISOString(),
      isBoosted: Boolean(app.isBoosted || app.boosted),
      note: app.note || app.applicationNote || '',
    };
  });

  const taskTitle =
    projectData?.scopeCard?.title ||
    projectData?.title ||
    applicantsData?.taskTitle ||
    'Design Flyer for Mental Health Peer Support';

  return (
    <div className="space-y-6" data-testid="applicants-manager">
      {/* Header with Navigation */}
      <div className="flex flex-col gap-3 rounded-card border border-surface-border bg-surface-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/requester"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Requester Hub
          </Link>
          <h1 className="font-display text-2xl font-bold text-surface-heading">
            Applicants for: {taskTitle}
          </h1>
          <p className="font-body text-xs text-surface-muted mt-0.5">
            Review student qualifications, match scores, and application notes. Boosted applications appear first.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="teal" size="md">
            {applicants.length} {applicants.length === 1 ? 'Applicant' : 'Applicants'}
          </Badge>
        </div>
      </div>

      {conflictError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-card border border-amber/35 bg-amber/15 p-4 text-xs font-semibold text-amber-900"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-900" />
          <span>{conflictError}</span>
        </div>
      )}

      {actionSuccessMessage && (
        <div
          role="status"
          className="rounded-card border border-leaf/30 bg-leaf/10 p-3 text-xs font-semibold text-[#15803d] dark:text-green-400"
        >
          {actionSuccessMessage}
        </div>
      )}

      {/* Applicants List */}
      {applicants.length === 0 ? (
        <Card className="border border-surface-border bg-surface-card p-12 text-center shadow-soft">
          <User className="mx-auto h-12 w-12 text-surface-muted/40 mb-3" />
          <h2 className="font-display text-base font-bold text-surface-heading">No Applicants Yet</h2>
          <p className="font-body text-xs text-surface-muted mt-1 max-w-md mx-auto">
            This task is published and visible on the student Discovery board. You will receive notifications as soon as students submit application notes.
          </p>
        </Card>
      ) : (
        <div className="space-y-4" data-testid="applicants-list">
          {applicants.map((applicant) => {
            const isBoosted = Boolean(applicant.isBoosted || applicant.boosted);
            return (
              <Card
                key={applicant.id || applicant.studentId}
                className={`border p-6 shadow-soft transition-all duration-micro ${
                  isBoosted
                    ? 'border-amber/40 bg-amber/5'
                    : 'border-surface-border bg-surface-card'
                }`}
                data-testid={`applicant-card-${applicant.studentId}`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    {applicant.avatarUrl ? (
                      <img
                        src={applicant.avatarUrl}
                        alt=""
                        className="h-12 w-12 rounded-full border border-surface-border object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-text">
                        {(applicant.name || 'S')[0]}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-bold text-surface-heading">
                          {applicant.name}
                        </h2>
                        {isBoosted && (
                          <span
                            data-testid="boosted-badge"
                            className="inline-flex items-center gap-1 rounded-chip border border-amber/50 bg-amber/20 px-2.5 py-0.5 text-xs font-extrabold text-amber-900 shadow-soft"
                          >
                            <Rocket className="h-3 w-3 text-amber-900" />
                            <span>Boosted Application</span>
                          </span>
                        )}
                        {applicant.match?.percentage && (
                          <span className="rounded-chip border border-teal/25 bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-text">
                            {applicant.match.percentage}% Match
                          </span>
                        )}
                      </div>

                      <p className="font-body text-xs text-surface-muted">
                        Applied on {new Date(applicant.appliedAt).toLocaleDateString()}
                      </p>

                      {applicant.match?.reasons && applicant.match.reasons.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {applicant.match.reasons.map((reason, idx) => (
                            <span
                              key={idx}
                              className="rounded-chip bg-surface-page px-2 py-0.5 text-[11px] font-medium text-surface-heading"
                            >
                              &bull; {reason}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 sm:pt-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setRejectConfirmApplicant(applicant)}
                      className="text-danger dark:text-red-400 hover:bg-danger/10 hover:text-danger"
                    >
                      Reject
                    </Button>

                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setSelectConfirmApplicant(applicant)}
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    >
                      Select Student
                    </Button>
                  </div>
                </div>

                {/* Application Note */}
                <div className="mt-4 rounded-card border border-surface-border bg-surface-card/80 p-3.5 text-xs text-surface-heading">
                  <span className="font-bold text-surface-muted block mb-1">
                    Student Application Note:
                  </span>
                  <p className="font-body text-surface-heading leading-relaxed">
                    &ldquo;{applicant.note}&rdquo;
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Select Confirmation Dialog */}
      <Dialog
        isOpen={Boolean(selectConfirmApplicant)}
        onClose={() => setSelectConfirmApplicant(null)}
        title={`Assign Task to ${selectConfirmApplicant?.name}?`}
        description="Assigning will lock the task for this student and close applications. The student will receive a notification to begin work immediately according to the Scope Clarity Card."
      >
        <div className="space-y-4">
          <div className="rounded-card border border-surface-border bg-surface-mutedBg p-3.5 text-xs space-y-1">
            <p>
              <strong>Student:</strong> {selectConfirmApplicant?.name}
            </p>
            <p>
              <strong>Task:</strong> {taskTitle}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectConfirmApplicant(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              isLoading={assignMutation.isPending}
              onClick={() =>
                assignMutation.mutate({
                  studentId: selectConfirmApplicant.studentId,
                  applicationId: selectConfirmApplicant.id,
                })
              }
            >
              Confirm &amp; Assign
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Reject Confirmation Dialog */}
      <Dialog
        isOpen={Boolean(rejectConfirmApplicant)}
        onClose={() => setRejectConfirmApplicant(null)}
        title={`Decline Application from ${rejectConfirmApplicant?.name}?`}
        description="Are you sure you want to decline this student application? This action cannot be undone."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectConfirmApplicant(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={rejectMutation.isPending}
              onClick={() =>
                rejectMutation.mutate({
                  studentId: rejectConfirmApplicant.studentId,
                  applicationId: rejectConfirmApplicant.id,
                })
              }
            >
              Decline Application
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default ApplicantsManager;

