import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { Input } from '../../../components/ui/Input.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { useToast } from '../../../components/ui/Toast.jsx';
import { isSubmittable } from '../../../lib/projectStatus.js';
import {
  Send,
  Plus,
  Trash2,
  AlertCircle,
  AlertTriangle,
  Clock,
} from 'lucide-react';

function isValidHttpUrl(string) {
  if (!string || typeof string !== 'string') return false;
  try {
    const url = new URL(string.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function SubmitWorkForm({
  projectId,
  dueDate,
  revisionsUsed = 0,
  revisionLimit = 2,
  status = 'assigned',
  onSuccess,
}) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [links, setLinks] = useState([{ label: '', url: '' }]);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);

  // Late check: gentle notice rather than block
  const isLate = dueDate ? new Date(dueDate).getTime() < Date.now() : false;
  const isRevisionLimitReached = revisionsUsed >= revisionLimit;
  const isIllegalTransition = !isSubmittable(status);

  const handleLinkChange = (index, field, value) => {
    setLinks((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });

    if (errors[`link_${index}_${field}`]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`link_${index}_${field}`];
        return next;
      });
    }
  };

  const handleAddLink = () => {
    if (links.length < 5) {
      setLinks((prev) => [...prev, { label: '', url: '' }]);
    }
  };

  const handleRemoveLink = (index) => {
    if (links.length > 1) {
      setLinks((prev) => prev.filter((_, i) => i !== index));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`link_${index}_label`];
        delete next[`link_${index}_url`];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!note.trim()) {
      newErrors.note = 'Please include a brief note explaining your submission.';
    } else if (note.trim().length > 1000) {
      newErrors.note = 'Submission note must be under 1,000 characters.';
    }

    links.forEach((l, idx) => {
      if (!l.url.trim()) {
        newErrors[`link_${idx}_url`] = 'Deliverable URL is required.';
      } else if (!isValidHttpUrl(l.url)) {
        newErrors[`link_${idx}_url`] = 'URL must begin with http:// or https://';
      }

      if (!l.label.trim()) {
        newErrors[`link_${idx}_label`] = 'Label is required (e.g. "Google Sheet", "Figma File").';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await apiClient.post(`/api/projects/${projectId}/submit`, payload);
      return res?.data ?? res;
    },
    onSuccess: (data) => {
      toast.success(
        data?.message || 'Deliverables submitted successfully for review.',
        'Work Submitted'
      );
      setServerError(null);
      queryClient.invalidateQueries(queryKeys.work.project(projectId));
      queryClient.invalidateQueries(queryKeys.dashboard.student);
      if (onSuccess) onSuccess();
    },
    onError: (err) => {
      const code = err?.code || 'SUBMIT_ERROR';
      if (code === 'REVISION_LIMIT_REACHED') {
        setServerError(
          `Revision limit reached (${revisionLimit} of ${revisionLimit} revisions used). This task cannot accept further resubmissions.`
        );
      } else if (code === 'ILLEGAL_TRANSITION') {
        setServerError(
          'This task is not in an active submission state. The requester or platform may have updated the task status.'
        );
      } else {
        setServerError(err?.message || 'Failed to submit work. Please check your inputs and try again.');
      }
    },
  });

  const handleSubmit = (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (submitMutation.isPending) return;
    setServerError(null);

    if (isRevisionLimitReached) {
      setServerError(
        `Revision limit reached (${revisionLimit} of ${revisionLimit} revisions used). Further submissions are locked.`
      );
      return;
    }

    if (isIllegalTransition) {
      setServerError('This task is not in an active submission state.');
      return;
    }

    if (!validate()) return;

    submitMutation.mutate({
      links: links.map((l) => ({ label: l.label.trim(), url: l.url.trim() })),
      note: note.trim(),
    });
  };

  return (
    <div
      data-testid="submit-work-form"
      className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft space-y-6"
    >
      <div>
        <h2 className="font-display text-lg font-bold text-surface-heading">
          {revisionsUsed > 0 ? 'Resubmit Deliverables' : 'Submit Your Work'}
        </h2>
        <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
          Provide 1 to 5 external links with descriptive labels and a note for the requester.
        </p>
      </div>

      {/* Gentle Late Notice (Never a block!) */}
      {isLate && (
        <div
          data-testid="late-submission-notice"
          className="rounded-card border border-amber/30 bg-amber/10 p-3.5 flex items-start gap-2.5 text-xs text-surface-heading"
        >
          <Clock className="h-4 w-4 text-amber shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="text-[#92400E] dark:text-[#FCD34D]">Scheduled deadline passed:</strong> Late submissions are fully accepted with grace! Campus organisations appreciate clear communication and thorough work.
          </p>
        </div>
      )}

      {/* Revision Limit Reached Block Message */}
      {isRevisionLimitReached && (
        <div
          role="alert"
          data-testid="revision-limit-reached-message"
          className="rounded-card border border-danger/30 bg-danger/10 p-4 flex items-start gap-3 text-xs text-danger dark:text-red-400"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">REVISION_LIMIT_REACHED</p>
            <p className="text-surface-heading leading-relaxed">
              The maximum number of revisions ({revisionLimit}) for this task has been reached. Further resubmissions are locked. Please contact the requester or campus coordinator if additional review is required.
            </p>
          </div>
        </div>
      )}

      {/* Illegal Transition Block Message */}
      {isIllegalTransition && (
        <div
          role="alert"
          data-testid="illegal-transition-message"
          className="rounded-card border border-amber/30 bg-amber/10 p-4 flex items-start gap-3 text-xs text-[#92400E] dark:text-[#FCD34D]"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">ILLEGAL_TRANSITION</p>
            <p className="text-surface-heading leading-relaxed">
              This task is currently in <strong className="capitalize">{status.replace('_', ' ')}</strong> status and is not accepting work submissions right now.
            </p>
          </div>
        </div>
      )}

      {/* Server Error Alert */}
      {serverError && (
        <div
          role="alert"
          data-testid="submit-server-error"
          className="rounded-card border border-danger/30 bg-danger/10 p-3.5 flex items-center gap-2 text-xs text-danger dark:text-red-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Deliverable Links: 1 to 5 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-surface-heading">
              Deliverable Links ({links.length} of 5)
            </span>
            {links.length < 5 && !isRevisionLimitReached && !isIllegalTransition && (
              <button
                type="button"
                onClick={handleAddLink}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add another link</span>
              </button>
            )}
          </div>

          {links.map((link, idx) => (
            <div
              key={idx}
              className="rounded-card border border-surface-border bg-surface-mutedBg p-3.5 sm:p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="sm:w-5/12 space-y-1">
                  <Input
                    variant="light"
                    id={`link-label-${idx}`}
                    label={`Link #${idx + 1} Label`}
                    placeholder="e.g. Google Sheet, Final Figma File"
                    value={link.label}
                    disabled={isRevisionLimitReached || isIllegalTransition}
                    onChange={(e) => handleLinkChange(idx, 'label', e.target.value)}
                    error={errors[`link_${idx}_label`]}
                  />
                </div>

                <div className="flex-1 space-y-1">
                  <Input
                    variant="light"
                    id={`link-url-${idx}`}
                    type="url"
                    label={`Link #${idx + 1} URL (http:// or https://)`}
                    placeholder="https://..."
                    value={link.url}
                    disabled={isRevisionLimitReached || isIllegalTransition}
                    onChange={(e) => handleLinkChange(idx, 'url', e.target.value)}
                    error={errors[`link_${idx}_url`]}
                  />
                </div>

                {links.length > 1 && !isRevisionLimitReached && !isIllegalTransition && (
                  <div className="sm:pt-7 shrink-0">
                    <button
                      type="button"
                      aria-label={`Remove link #${idx + 1}`}
                      onClick={() => handleRemoveLink(idx)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-danger/25 text-surface-muted hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Note textarea */}
        <div className="space-y-1">
          <Textarea
            variant="light"
            id="submission-note"
            label="Submission Note"
            placeholder="Describe what you completed, summarize findings, or note any instructions for the requester..."
            rows={4}
            value={note}
            disabled={isRevisionLimitReached || isIllegalTransition}
            onChange={(e) => {
              setNote(e.target.value);
              if (errors.note) setErrors((prev) => ({ ...prev, note: null }));
            }}
            error={errors.note}
            hint={`${note.length}/1000 characters. Keep focus on how deliverable meets Scope Card criteria.`}
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <Button
            type="submit"
            onClick={handleSubmit}
            variant="primary"
            size="lg"
            className="w-full justify-center sm:w-auto"
            data-testid="submit-work-button"
            disabled={
              isRevisionLimitReached ||
              isIllegalTransition ||
              submitMutation.isPending
            }
            isLoading={submitMutation.isPending}
            leftIcon={<Send className="h-4 w-4" />}
          >
            {revisionsUsed > 0 ? 'Submit Revision' : 'Submit Work'}
          </Button>
        </div>
      </form>
    </div>
  );
}

SubmitWorkForm.propTypes = {
  projectId: PropTypes.string.isRequired,
  dueDate: PropTypes.string,
  revisionsUsed: PropTypes.number,
  revisionLimit: PropTypes.number,
  status: PropTypes.string,
  onSuccess: PropTypes.func,
};
