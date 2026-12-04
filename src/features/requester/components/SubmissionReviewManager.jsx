import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { requesterApi } from '../api/requesterApi.js';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { StarRating } from '../../../components/ui/StarRating.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { toCanonicalFeedbackTag } from '../../../config/feedbackTags.js';
import { getTaskTitle } from '../../../lib/taskHelpers.js';
import { isCompleted } from '../../../lib/projectStatus.js';
import {
  CheckCircle2,
  RotateCcw,
  ExternalLink,
  ArrowLeft,
  Clock,
  EyeOff,
  Send,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';

const SUGGESTED_TAGS = [
  'Exceeded Expectations',
  'Great Communication',
  'Attention to Detail',
  'Fast Delivery',
  'Responsive to Feedback',
  'High Quality Deliverable',
];

/**
 * SubmissionReviewManager provides the requester inspection interface for submitted work.
 * Supports accepting deliverables, requesting revisions with required comments and iteration limits,
 * and submitting double-blind mutual feedback (Quality, Communication, Timeliness).
 */
export function SubmissionReviewManager() {
  const { id: taskId } = useParams();
  const queryClient = useQueryClient();

  const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [revisionComment, setRevisionComment] = useState('');
  const [revisionError, setRevisionError] = useState('');

  // Requester Feedback Form State
  const [feedbackRatings, setFeedbackRatings] = useState({
    quality: 5,
    communication: 5,
    timeliness: 5,
  });
  const [feedbackTags, setFeedbackTags] = useState([]);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSuccessMessage, setFeedbackSuccessMessage] = useState('');
  const [feedbackError, setFeedbackError] = useState('');

  const {
    data: reviewData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['task-review', taskId],
    queryFn: async () => {
      const res = await requesterApi.getReview(taskId);
      return res || null;
    },
    enabled: Boolean(taskId),
  });

  const targetSubmissionId =
    reviewData?.latestSubmission?._id ||
    reviewData?.latestSubmission?.id ||
    reviewData?.submissions?.[0]?._id ||
    reviewData?.submissions?.[0]?.id ||
    taskId;

  const acceptMutation = useMutation({
    mutationFn: () => requesterApi.acceptSubmission(targetSubmissionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-review', taskId] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setIsAcceptModalOpen(false);
    },
  });

  const revisionMutation = useMutation({
    mutationFn: (comment) => requesterApi.requestRevision(targetSubmissionId, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-review', taskId] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setIsRevisionModalOpen(false);
      setRevisionComment('');
      setRevisionError('');
    },
    onError: (err) => {
      setRevisionError(err.message || 'Failed to request revision.');
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: (payload) => requesterApi.submitFeedback(taskId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-review', taskId] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setFeedbackSuccessMessage('Thank you! Your feedback has been sealed and saved.');
    },
    onError: (err) => {
      setFeedbackError(err.message || 'Failed to submit feedback.');
    },
  });

  const handleToggleTag = (tag) => {
    setFeedbackTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleRequestRevisionSubmit = (e) => {
    e.preventDefault();
    if (!revisionComment.trim()) {
      setRevisionError('A feedback comment explaining the requested changes is required.');
      return;
    }
    revisionMutation.mutate(revisionComment);
  };

  const handleFeedbackSubmit = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (feedbackMutation.isPending) return;
    feedbackMutation.mutate({
      ratings: feedbackRatings,
      tags: feedbackTags.map(toCanonicalFeedbackTag).filter(Boolean),
      comment: feedbackComment,
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="review-loading">
        <Skeleton className="h-20 w-full rounded-card" />
        <Skeleton className="h-80 w-full rounded-card" />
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
          {error?.message || 'Failed to load submission review.'}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  const task = reviewData?.task;
  const student = reviewData?.student;
  const submission = reviewData?.latestSubmission;

  const revisionsUsed = task?.revisionsUsed || 0;
  const revisionLimit = task?.revisionLimit || 2;
  const revisionsLeft = Math.max(0, revisionLimit - revisionsUsed);
  const isRevisionLimitReached = revisionsUsed >= revisionLimit;
  const isAccepted =
    isCompleted(task?.status) ||
    task?.status?.toLowerCase() === 'accepted' ||
    submission?.status === 'accepted';

  return (
    <div className="space-y-6" data-testid="submission-review-manager">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col gap-3 rounded-card border border-surface-border bg-surface-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/requester"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Requester Hub
          </Link>
          <h1 className="font-display text-2xl font-bold text-surface-heading">
            Review Submission: {getTaskTitle(task)}
          </h1>
          <p className="font-body text-xs text-surface-muted mt-0.5">
            Deliverable submitted by {student?.name || 'Student'}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant={isAccepted ? 'leaf' : 'amber'}
            size="md"
            className="capitalize font-semibold"
          >
            {isAccepted ? 'Accepted' : 'Under Review'}
          </Badge>
        </div>
      </div>

      {/* Main Review Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card className="border border-surface-border bg-surface-card p-6 shadow-soft sm:p-7 space-y-6">
            <div className="border-b border-surface-border pb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                Student Deliverable Submission
              </span>
              <h2 className="font-display text-lg font-bold text-surface-heading mt-0.5">
                Submitted Links &amp; Notes
              </h2>
              {submission?.submittedAt && (
                <p className="font-body text-xs text-surface-muted mt-1 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-brand-text" /> Submitted on{' '}
                  {new Date(submission.submittedAt).toLocaleString()}
                </p>
              )}
            </div>

            {/* External Links */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-surface-muted mb-2.5">
                Deliverable Links ({submission?.links?.length || 0})
              </h3>
              <div className="space-y-2">
                {submission?.links && submission.links.length > 0 ? (
                  submission.links.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-card border border-surface-border bg-surface-mutedBg p-3.5 text-xs text-surface-heading hover:border-teal hover:bg-surface-mutedBg transition-colors"
                    >
                      <span className="font-semibold text-brand-text truncate">{link.label}</span>
                      <span className="flex items-center gap-1 text-surface-muted">
                        <span className="truncate max-w-[200px] sm:max-w-xs">{link.url}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </span>
                    </a>
                  ))
                ) : (
                  <p className="text-xs text-surface-muted">No external links attached.</p>
                )}
              </div>
            </div>

            {/* Submission Note */}
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-surface-muted mb-2">
                Student Notes
              </h3>
              <div className="rounded-card border border-surface-border bg-surface-card p-4 text-xs font-body text-surface-heading leading-relaxed">
                {submission?.note || 'No additional note provided by the student.'}
              </div>
            </div>

            {/* Action Bar (when not yet accepted) */}
            {!isAccepted && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-surface-border">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-surface-heading">Revisions:</span>
                  <span
                    className={`rounded-chip px-2.5 py-0.5 font-bold ${
                      isRevisionLimitReached ? 'bg-danger/15 text-danger dark:text-red-400' : 'bg-brand-soft text-brand-text'
                    }`}
                  >
                    {revisionsUsed} of {revisionLimit} used ({revisionsLeft} remaining)
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isRevisionLimitReached}
                    onClick={() => setIsRevisionModalOpen(true)}
                    leftIcon={<RotateCcw className="h-4 w-4" />}
                  >
                    Request Revision
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setIsAcceptModalOpen(true)}
                    leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  >
                    Accept Work
                  </Button>
                </div>
              </div>
            )}

            {isRevisionLimitReached && !isAccepted && (
              <div
                role="alert"
                className="rounded-card border border-danger/30 bg-danger/10 p-3.5 text-xs text-danger dark:text-red-400 font-semibold flex items-center gap-2"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Revision limit reached ({revisionLimit} of {revisionLimit}). You must either accept the deliverable or contact campus support.
                </span>
              </div>
            )}
          </Card>

          {/* Requester Feedback Section (revealed when accepted) */}
          {isAccepted && (
            <Card data-testid="requester-feedback-form" className="border border-surface-border bg-surface-card p-6 shadow-soft sm:p-7 space-y-6">
              <div className="border-b border-surface-border pb-4">
                <div className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5 text-brand-text" />
                  <h2 className="font-display text-lg font-bold text-surface-heading">
                    Requester Review &amp; Feedback
                  </h2>
                </div>
                <p className="font-body text-xs text-surface-muted mt-1">
                  Rate the student&apos;s contribution across quality, communication, and timeliness.
                </p>
              </div>

              {/* Double-Blind Review Explainer Banner */}
              <div className="flex items-start gap-3 rounded-card border border-teal/30 bg-brand-soft p-4 text-xs text-surface-heading">
                <EyeOff className="h-5 w-5 text-brand-text shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold text-brand-text">Double-Blind Review Policy</p>
                  <p className="text-surface-muted leading-relaxed">
                    Your ratings and comments are sealed and will not be displayed to the student until they have also submitted their review of your organisation.
                  </p>
                </div>
              </div>

              {feedbackSuccessMessage ? (
                <div
                  role="status"
                  className="rounded-card border border-leaf/30 bg-leaf/10 p-4 text-xs font-semibold text-[#15803d] dark:text-green-400"
                >
                  {feedbackSuccessMessage}
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-6">
                  {feedbackError && (
                    <p className="font-body text-xs text-danger dark:text-red-400 font-semibold">{feedbackError}</p>
                  )}

                  {/* 3 Requester Ratings: Quality, Communication, Timeliness */}
                  <div className="space-y-4 rounded-card border border-surface-border bg-surface-mutedBg p-5">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <span className="font-display text-xs font-bold text-surface-heading">
                          Quality of Deliverable
                        </span>
                        <p className="text-[11px] text-surface-muted">
                          Accurate, complete, and aligned with Scope Clarity Card criteria.
                        </p>
                      </div>
                      <StarRating
                        value={feedbackRatings.quality}
                        onChange={(val) =>
                          setFeedbackRatings((prev) => ({ ...prev, quality: val }))
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-t border-surface-border pt-3">
                      <div>
                        <span className="font-display text-xs font-bold text-surface-heading">
                          Communication &amp; Responsiveness
                        </span>
                        <p className="text-[11px] text-surface-muted">
                          Prompt questions, clear updates, and collaborative attitude.
                        </p>
                      </div>
                      <StarRating
                        value={feedbackRatings.communication}
                        onChange={(val) =>
                          setFeedbackRatings((prev) => ({ ...prev, communication: val }))
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-t border-surface-border pt-3">
                      <div>
                        <span className="font-display text-xs font-bold text-surface-heading">
                          Timeliness &amp; Reliability
                        </span>
                        <p className="text-[11px] text-surface-muted">
                          Delivered according to the agreed due date schedule.
                        </p>
                      </div>
                      <StarRating
                        value={feedbackRatings.timeliness}
                        onChange={(val) =>
                          setFeedbackRatings((prev) => ({ ...prev, timeliness: val }))
                        }
                      />
                    </div>
                  </div>

                  {/* Suggested Tags */}
                  <div>
                    <span className="font-display text-xs font-bold text-surface-heading block mb-2">
                      Feedback Tags (Select all that apply)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {SUGGESTED_TAGS.map((tag) => {
                        const isSelected = feedbackTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleToggleTag(tag)}
                            className={`rounded-chip border px-3 py-1 text-xs font-semibold transition-colors ${
                              isSelected
                                ? 'border-teal bg-teal text-white shadow-soft'
                                : 'border-surface-border bg-surface-card text-surface-heading hover:bg-surface-mutedBg'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Feedback Comment */}
                  <Textarea
                    label="Constructive Feedback & Recommendation"
                    id="requester-feedback-comment"
                    variant="light"
                    rows={4}
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Describe how the student performed, notable strengths, and areas for ongoing skill development..."
                    hint="This review will contribute to the student's verified Impact Passport."
                  />

                  <div className="flex items-center justify-end">
                    <Button
                      type="submit"
                      onClick={handleFeedbackSubmit}
                      variant="primary"
                      isLoading={feedbackMutation.isPending}
                      rightIcon={<Send className="h-4 w-4" />}
                    >
                      Submit Sealed Feedback
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          )}
        </div>

        {/* Right Column: Task & Student Meta */}
        <div className="space-y-6 lg:col-span-4">
          <Card className="border border-surface-border bg-surface-card p-5 shadow-soft space-y-4">
            <h3 className="font-display text-sm font-bold text-surface-heading border-b border-surface-border pb-2.5">
              Task Scope Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-surface-muted block font-semibold">Deliverable Objective:</span>
                <p className="text-surface-heading font-medium mt-0.5">{task?.deliverable}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-surface-border pt-2.5">
                <div>
                  <span className="text-surface-muted block font-semibold">Compensation:</span>
                  <p className="text-surface-heading font-bold">
                    {task?.compensation === 'Paid'
                      ? `$${task?.paidAmount} (paid by college outside app)`
                      : 'Volunteer'}
                  </p>
                </div>
                <div>
                  <span className="text-surface-muted block font-semibold">Virtual Coins:</span>
                  <p className="text-brand-text font-bold">{task?.rewardCoins || 20} coins</p>
                </div>
              </div>

              <div className="border-t border-surface-border pt-2.5">
                <span className="text-surface-muted block font-semibold">Assigned Student:</span>
                <p className="text-surface-heading font-bold">{student?.name}</p>
                <p className="text-surface-muted text-[11px]">{student?.email}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Accept Work Dialog */}
      <Dialog
        isOpen={isAcceptModalOpen}
        onClose={() => setIsAcceptModalOpen(false)}
        title={`Accept Deliverable for ${task?.title}?`}
        description="Accepting the deliverable marks the work completed and releases the student's virtual rewards. You will then be prompted to leave mutual review feedback."
      >
        <div className="flex items-center justify-end gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsAcceptModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={acceptMutation.isPending}
            onClick={() => acceptMutation.mutate()}
          >
            Confirm Acceptance
          </Button>
        </div>
      </Dialog>

      {/* Request Revision Dialog */}
      <Dialog
        isOpen={isRevisionModalOpen}
        onClose={() => setIsRevisionModalOpen(false)}
        title="Request Submission Revision"
        description={`Specify exactly what adjustments are required based on the Scope Clarity Card criteria. Revisions left after this request: ${revisionsLeft - 1}.`}
      >
        <form onSubmit={handleRequestRevisionSubmit} className="space-y-4">
          {revisionError && (
            <p className="font-body text-xs text-danger dark:text-red-400 font-semibold">{revisionError}</p>
          )}

          <Textarea
            label="Revision Instructions for Student"
            id="revision-comment-input"
            variant="light"
            rows={4}
            value={revisionComment}
            onChange={(e) => setRevisionComment(e.target.value)}
            placeholder="e.g. The data in column C is missing standardized ISO 8601 formatting. Please update all dates to YYYY-MM-DD..."
            required
          />

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRevisionModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={revisionMutation.isPending}
            >
              Send Revision Request
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

export default SubmissionReviewManager;

