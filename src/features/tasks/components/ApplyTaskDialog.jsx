import React, { useState, useCallback, useContext } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, API_EVENTS } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { useToast } from '../../../components/ui/Toast.jsx';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { premiumApi } from '../../premium/api/premiumApi.js';
import { AlertCircle, Coins, ArrowRight, Sparkles, Copy, Check } from 'lucide-react';

/**
 * ApplyTaskDialog Component
 *
 * Accessible modal dialog enabling students to apply for a micro-task.
 * Handles:
 * - 500-character maximum application note with character counter
 * - Paid task 30-coin stake requirement banner
 * - API error code mapping: ALREADY_APPLIED, NOT_YET_VISIBLE, INSUFFICIENT_COINS, TASK_ALREADY_ASSIGNED
 * - Query invalidation after mutation
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Dialog open state
 * @param {Function} props.onClose - Dialog close handler
 * @param {Object} props.task - Target task
 */
export function ApplyTaskDialog({ isOpen, onClose, task, onSuccess: onAppliedSuccess }) {
  const auth = useContext(AuthContext);
  const user = auth?.user ?? null;
  const [note, setNote] = useState('');
  const [teamMembersInput, setTeamMembersInput] = useState('');
  const [apiError, setApiError] = useState(null);
  const [isDrafting, setIsDrafting] = useState(false);
  const [isAiDrafted, setIsAiDrafted] = useState(false);
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();
  const toast = useToast();

  const isPaid = task?.compensation === 'Paid';
  const teamSize = Number(task?.teamSize) || 1;
  const isTeamTask = teamSize > 1;

  const handleAiDraft = async () => {
    if (!user?.isPremium) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
            detail: { feature: 'AI Proposal Writing Assistant' },
          })
        );
      }
      return;
    }

    try {
      setIsDrafting(true);
      const res = await premiumApi.generateProposal({ taskId: task.id, existingNote: note });
      if (res?.draft) {
        setNote(res.draft);
        setIsAiDrafted(true);
      }
    } catch (err) {
      if (err?.code !== 'PREMIUM_REQUIRED') {
        toast.error(err?.message || 'Failed to generate draft proposal. Please try again.');
      }
    } finally {
      setIsDrafting(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!note) return;
    try {
      await navigator.clipboard.writeText(note);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy draft to clipboard.');
    }
  };

  const applyMutation = useMutation({
    mutationFn: async () => {
      setApiError(null);
      const noteToSend = note.trim() || 'Applying for this verified campus project.';
      const teamMembers = teamMembersInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const targetTaskId = task?.id || task?._id;
      return apiClient.post(`/api/projects/${targetTaskId}/apply`, {
        note: noteToSend,
        ...(teamMembers.length > 0 ? { teamMembers } : {}),
      });
    },
    onSuccess: (data) => {
      onAppliedSuccess?.();
      toast.success(
        data?.message || 'Your application has been submitted successfully.',
        'Application Submitted'
      );
      // Invalidate relevant queries to update server state
      const targetTaskId = task?.id || task?._id;
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(targetTaskId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.root });

      setNote('');
      setTeamMembersInput('');
      setIsAiDrafted(false);
      setApiError(null);
      onClose();
    },
    onError: (err) => {
      const code = err?.code || 'GENERIC_ERROR';
      const message = err?.message || 'An error occurred while submitting your application.';

      setApiError({ code, message });

      // In case of TASK_ALREADY_ASSIGNED, refresh task detail immediately
      if (code === 'TASK_ALREADY_ASSIGNED') {
        queryClient.invalidateQueries(queryKeys.projects.detail(task.id));
        queryClient.invalidateQueries(queryKeys.projects.all);
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    applyMutation.mutate();
  };

  const handleClose = useCallback(() => {
    if (!applyMutation.isPending) {
      setApiError(null);
      setIsAiDrafted(false);
      onClose();
    }
  }, [applyMutation.isPending, onClose]);

  if (!task) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={handleClose}
      title={`Apply for ${task.title}`}
      description="Submit a short note explaining why you're a good fit for this verified campus task."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {/* Paid task 30-coin stake callout */}
        {isPaid && (
          <div
            data-testid="paid-stake-notice"
            className="flex items-start gap-2.5 rounded-card border border-amber/35 bg-amber/15 p-3.5 text-xs text-amber-950"
          >
            <Coins className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="font-bold">Paid Task Stake Requirement</p>
              <p className="font-medium text-amber-900 leading-relaxed">
                This uses a 30-coin stake that is returned if you are not selected.
              </p>
            </div>
          </div>
        )}

        {/* Note input with max 500 character counter and AI Proposal Helper */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label htmlFor="apply-note-input" className="text-xs font-semibold text-surface-heading">
                Application note
              </label>
              {isAiDrafted && (
                <Badge variant="warning" size="sm">
                  AI-drafted
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isAiDrafted && (
                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-brand-text hover:underline focus-visible:outline-none"
                  aria-label="Copy draft to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#15803d] dark:text-green-400" aria-hidden="true" />
                      <span className="text-[#15803d] dark:text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy draft</span>
                    </>
                  )}
                  <span className="sr-only" aria-live="polite">
                    {copied ? 'Draft copied to clipboard' : ''}
                  </span>
                </button>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAiDraft}
                isLoading={isDrafting}
                data-testid="ai-proposal-helper-btn"
                leftIcon={<Sparkles className="h-3.5 w-3.5 text-amber-600" />}
                className="text-xs py-1 h-7 border-amber/40 bg-amber/5 hover:bg-amber/10 text-amber-950"
              >
                AI Proposal Helper
              </Button>
            </div>
          </div>

          <Textarea
            variant="light"
            id="apply-note-input"
            rows={4}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Briefly describe your relevant coursework, tools you use, and when you can complete this task..."
            hint="Explain your background and why you are interested (max 500 characters)."
          />
          <div className="flex justify-between items-center text-xs text-[#4B5563] dark:text-surface-muted pr-1">
            <span className="text-[11px] text-surface-muted">
              {isAiDrafted ? 'You can freely edit this AI-generated draft before submitting.' : ''}
            </span>
            <span
              data-testid="note-char-counter"
              className={note.length >= 480 ? 'font-bold text-amber-700' : ''}
            >
              {note.length} / 500
            </span>
          </div>
        </div>

        {/* Team Application: Teammate invitations */}
        {isTeamTask && (
          <div className="rounded-card border border-surface-border bg-brand-soft p-3 space-y-1.5 text-xs">
            <label htmlFor="team-members-input" className="font-semibold text-surface-heading flex items-center justify-between">
              <span>Team Application (Team Size: {teamSize})</span>
              <span className="text-[#4B5563] dark:text-surface-muted font-normal">Max {teamSize - 1} teammate(s)</span>
            </label>
            <input
              id="team-members-input"
              type="text"
              placeholder="Teammate student IDs or usernames (comma-separated)"
              value={teamMembersInput}
              onChange={(e) => setTeamMembersInput(e.target.value)}
              className="w-full rounded-md border border-surface-border bg-surface-card px-3 py-1.5 text-xs text-surface-heading focus:border-teal focus:outline-none"
            />
            <p className="text-[11px] text-[#4B5563] dark:text-surface-muted">
              Invited teammates will receive an invitation on their dashboard with 48 hours to confirm participation.
            </p>
          </div>
        )}

        {/* Structured error handling display */}
        {apiError && (
          <div
            role="alert"
            data-testid={`apply-error-${apiError.code.toLowerCase()}`}
            className="rounded-card border border-danger/25 bg-danger/10 p-3 text-xs text-danger dark:text-red-400 flex items-start gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-left flex-1">
              <p className="font-bold">
                {apiError.code === 'ALREADY_APPLIED' && 'Application Already Submitted'}
                {apiError.code === 'NOT_YET_VISIBLE' && 'Early Access Period Active'}
                {apiError.code === 'INSUFFICIENT_COINS' && 'Insufficient SkillCoin Balance'}
                {apiError.code === 'TASK_ALREADY_ASSIGNED' && 'Task No Longer Available'}
                {!['ALREADY_APPLIED', 'NOT_YET_VISIBLE', 'INSUFFICIENT_COINS', 'TASK_ALREADY_ASSIGNED'].includes(apiError.code) && 'Submission Error'}
              </p>
              <p className="leading-relaxed">{apiError.message}</p>

              {/* Special link for INSUFFICIENT_COINS */}
              {apiError.code === 'INSUFFICIENT_COINS' && (
                <div className="pt-1">
                  <Link
                    to="/wallet"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 font-bold text-[#0B5C55] dark:text-teal-soft hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
                  >
                    <span>Ways to earn coins</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dialog Action Buttons inside the form */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-border">
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={handleClose}
            disabled={applyMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            size="sm"
            type="submit"
            data-testid="submit-apply-button"
            isLoading={applyMutation.isPending}
            disabled={applyMutation.isPending}
          >
            Submit Application
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default ApplyTaskDialog;
