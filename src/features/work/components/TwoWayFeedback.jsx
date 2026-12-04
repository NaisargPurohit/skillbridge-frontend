import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { StarRating } from '../../../components/ui/StarRating.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { useToast } from '../../../components/ui/Toast.jsx';
import { toCanonicalFeedbackTag, getFeedbackTagLabel } from '../../../config/feedbackTags.js';
import {
  EyeOff,
  Clock,
  ShieldCheck,
  Send,
} from 'lucide-react';

const SUGGESTED_TAGS = [
  'Clear Scope',
  'Responsive',
  'Helpful Guidance',
  'Appreciative',
  'Fair Expectations',
  'Prompt Review',
];

export function TwoWayFeedback({
  projectId,
  feedback = {},
  taskAccepted = false,
  onSuccess,
}) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [clarityRating, setClarityRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [fairnessRating, setFairnessRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState(['Clear Scope', 'Responsive']);
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState(null);

  const isRevealed = Boolean(feedback.isRevealed ?? feedback.revealed ?? false);
  const studentReview =
    feedback.studentReview ||
    (feedback.myFeedback?.fromRole === 'student' ? feedback.myFeedback : null) ||
    (feedback.counterpartFeedback?.fromRole === 'student' ? feedback.counterpartFeedback : null) ||
    (feedback.myFeedback?.ratings?.clarity ? feedback.myFeedback : null) ||
    (feedback.counterpartFeedback?.ratings?.clarity ? feedback.counterpartFeedback : null);

  const requesterReview =
    feedback.requesterReview ||
    (feedback.myFeedback?.fromRole === 'requester' ? feedback.myFeedback : null) ||
    (feedback.counterpartFeedback?.fromRole === 'requester' ? feedback.counterpartFeedback : null) ||
    (feedback.myFeedback?.ratings?.quality ? feedback.myFeedback : null) ||
    (feedback.counterpartFeedback?.ratings?.quality ? feedback.counterpartFeedback : null);

  const status =
    feedback.status ||
    (isRevealed
      ? 'revealed'
      : (studentReview || feedback.myFeedback ? 'waiting_for_other' : 'not_started'));

  const isWaiting = status === 'waiting_for_other' || (Boolean(studentReview) && !isRevealed);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const feedbackMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post(`/api/projects/${projectId}/feedback`, payload);
      return res?.data ?? res;
    },
    onSuccess: (data) => {
      toast.success(
        data?.message || 'Mutual feedback submitted. Sealed until both sides complete.',
        'Feedback Recorded'
      );
      queryClient.invalidateQueries(queryKeys.work.project(projectId));
      queryClient.invalidateQueries(queryKeys.dashboard.student);
      if (onSuccess) onSuccess();
    },
    onError: (err) => {
      toast.error(
        err?.message || 'Failed to submit feedback. Please try again.',
        'Submission Error'
      );
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setCommentError('Please share a brief comment about your experience working with this requester.');
      return;
    }

    feedbackMutation.mutate({
      ratings: {
        clarity: clarityRating,
        responsiveness: communicationRating,
        fairness: fairnessRating,
      },
      tags: selectedTags.map(toCanonicalFeedbackTag).filter(Boolean),
      comment: comment.trim(),
    });
  };

  if (!taskAccepted) {
    return (
      <div
        data-testid="feedback-locked"
        className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft space-y-2 text-center"
      >
        <EyeOff className="mx-auto h-7 w-7 text-[#4B5563] dark:text-surface-muted" aria-hidden="true" />
        <h2 className="font-display text-base font-bold text-surface-heading">
          Feedback Unlocks Upon Acceptance
        </h2>
        <p className="text-xs text-[#4B5563] dark:text-surface-muted max-w-md mx-auto">
          Mutual ratings open once the requester officially accepts your completed deliverable.
        </p>
      </div>
    );
  }

  // 1. REVEALED STATE: Both parties have submitted, reviews unlocked
  if (isRevealed && studentReview && requesterReview) {
    return (
      <div
        data-testid="feedback-revealed-state"
        className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft space-y-6"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-surface-heading">
                Verified Mutual Reviews
              </h2>
              <Badge variant="teal" size="sm">
                Revealed
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
              Double-blind ratings unlocked. Both reviews are permanently recorded to verified portfolios.
            </p>
          </div>
          <ShieldCheck className="h-6 w-6 text-brand-text shrink-0" aria-hidden="true" />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Card 1: Student Review of Requester */}
          <div
            data-testid="student-review-card"
            className="rounded-card border border-surface-border bg-surface-mutedBg p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-surface-heading">
                Your Review of Requester
              </span>
              <span className="text-[11px] text-[#4B5563] dark:text-surface-muted">
                {studentReview.submittedAt
                  ? new Date(studentReview.submittedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Submitted'}
              </span>
            </div>

            <div className="space-y-1.5 py-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#4B5563] dark:text-surface-muted">Clarity of Brief:</span>
                <StarRating value={studentReview.ratings?.clarity || 5} readonly size="sm" />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#4B5563] dark:text-surface-muted">Communication:</span>
                <StarRating value={studentReview.ratings?.communication || 5} readonly size="sm" />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#4B5563] dark:text-surface-muted">Fairness & Respect:</span>
                <StarRating value={studentReview.ratings?.fairness || 5} readonly size="sm" />
              </div>
            </div>

            {studentReview.tags && studentReview.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {studentReview.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-chip border border-surface-border bg-surface-card px-2 py-0.5 text-[10px] font-semibold text-brand-text"
                  >
                    {getFeedbackTagLabel(t)}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs text-surface-heading italic font-body pt-1 border-t border-surface-border">
              &ldquo;{studentReview.comment}&rdquo;
            </p>
          </div>

          {/* Card 2: Requester Review of Student */}
          <div
            data-testid="requester-review-card"
            className="rounded-card border border-surface-border bg-brand-soft p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-surface-heading">
                Requester&apos;s Review of You
              </span>
              <span className="text-[11px] text-[#4B5563] dark:text-surface-muted">
                {requesterReview.submittedAt
                  ? new Date(requesterReview.submittedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Submitted'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <StarRating value={requesterReview.rating || 5} readonly size="md" />
              <span className="text-xs font-bold text-surface-heading">
                {requesterReview.rating || 5}.0 Verified Rating
              </span>
            </div>

            {requesterReview.tags && requesterReview.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {requesterReview.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-chip border border-surface-border bg-surface-card px-2 py-0.5 text-[10px] font-semibold text-brand-text"
                  >
                    {getFeedbackTagLabel(t)}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs text-surface-heading italic font-body pt-1 border-t border-surface-border">
              &ldquo;{requesterReview.comment}&rdquo;
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. WAITING STATE: Student submitted, waiting for requester to submit
  if (isWaiting) {
    return (
      <div
        data-testid="feedback-waiting-state"
        className="rounded-card border border-amber/30 bg-amber/10 p-6 shadow-soft space-y-4"
      >
        <div className="flex items-start gap-3">
          <Clock className="h-6 w-6 text-amber shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-surface-heading">
                Waiting for the other side
              </h2>
              <Badge variant="amber" size="sm">
                Sealed
              </Badge>
            </div>
            <p className="text-xs text-surface-heading leading-relaxed">
              You have submitted your feedback! Under our double-blind review policy, ratings remain hidden until the requester submits their review. This prevents retaliation and ensures genuine ratings.
            </p>
          </div>
        </div>

        <div className="rounded-md border border-amber/20 bg-surface-card/70 p-4 text-xs text-[#4B5563] dark:text-surface-muted space-y-1">
          <p className="font-semibold text-surface-heading">What happens next?</p>
          <p>
            As soon as the organisation completes their review of your work, both sides will unlock simultaneously and be added to your verified Impact Passport.
          </p>
        </div>
      </div>
    );
  }

  // 3. UNREVIEWED STATE: Form to submit student-to-requester feedback
  return (
    <div
      data-testid="feedback-form-container"
      className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft space-y-6"
    >
      <div>
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-bold text-surface-heading">
            Two-Way Mutual Feedback
          </h2>
          <Badge variant="teal" size="sm">
            Task Accepted
          </Badge>
        </div>
        <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
          Rate your experience working with this campus organisation.
        </p>
      </div>

      {/* Blind-reveal explainer banner */}
      <div
        data-testid="blind-reveal-explanation"
        className="rounded-card border border-surface-border bg-brand-soft p-4 flex items-start gap-3 text-xs"
      >
        <EyeOff className="h-5 w-5 text-brand-text shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold text-surface-heading">Double-Blind Review Policy</p>
          <p className="text-[#4B5563] dark:text-surface-muted leading-relaxed">
            Both sides review blind. Your ratings and comments are sealed until both you and the requester have submitted, preventing retaliatory scores and ensuring complete trust.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Three Ratings */}
        <div className="rounded-card border border-surface-border bg-surface-mutedBg p-4 space-y-3 text-xs">
          <span className="font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
            Organisation Ratings
          </span>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium text-surface-heading">Clarity of Scope & Brief:</span>
            <StarRating
              value={clarityRating}
              onChange={setClarityRating}
              size="md"
              ariaLabel="Rate clarity of brief"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-surface-border pt-2">
            <span className="font-medium text-surface-heading">Communication & Responsiveness:</span>
            <StarRating
              value={communicationRating}
              onChange={setCommunicationRating}
              size="md"
              ariaLabel="Rate communication and responsiveness"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-surface-border pt-2">
            <span className="font-medium text-surface-heading">Fairness & Respectful Collaboration:</span>
            <StarRating
              value={fairnessRating}
              onChange={setFairnessRating}
              size="md"
              ariaLabel="Rate fairness and respectful collaboration"
            />
          </div>
        </div>

        {/* Suggested Tag Chips */}
        <div className="space-y-2">
          <span className="block text-xs font-bold text-surface-heading">
            Experience Tags (Select all that apply)
          </span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleTag(tag)}
                  className={`rounded-chip px-3 py-1 text-xs font-semibold transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    isSelected
                      ? 'border border-teal bg-teal text-white shadow-xs'
                      : 'border border-surface-border bg-surface-card text-[#4B5563] dark:text-surface-muted hover:bg-surface-mutedBg'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comment textarea */}
        <div className="space-y-1">
          <Textarea
            variant="light"
            id="feedback-comment"
            label="Feedback Comment"
            placeholder="Share feedback on what went well or how the organisation supported your work..."
            rows={4}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (commentError) setCommentError(null);
            }}
            error={commentError}
            hint="Constructive, honest feedback helps future students and campus partners thrive."
          />
        </div>

        {/* Submit feedback button */}
        <div className="pt-2">
          <Button
            type="submit"
            onClick={handleSubmit}
            variant="primary"
            size="lg"
            className="w-full justify-center sm:w-auto"
            data-testid="submit-feedback-button"
            isLoading={feedbackMutation.isPending}
            disabled={feedbackMutation.isPending}
            leftIcon={<Send className="h-4 w-4" />}
          >
            Submit Sealed Review
          </Button>
        </div>
      </form>
    </div>
  );
}

TwoWayFeedback.propTypes = {
  projectId: PropTypes.string.isRequired,
  feedback: PropTypes.shape({
    status: PropTypes.string,
    studentReview: PropTypes.object,
    requesterReview: PropTypes.object,
    isRevealed: PropTypes.bool,
  }),
  taskAccepted: PropTypes.bool,
  onSuccess: PropTypes.func,
};
