import React, { useState, useContext } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client.js';
import { Dialog } from './Dialog.jsx';
import { Button } from './Button.jsx';
import { Select } from './Select.jsx';
import { Textarea } from './Textarea.jsx';
import { useToast } from './Toast.jsx';
import { AuthContext } from '../../features/auth/AuthContext.jsx';
import { AlertCircle, Flag, ShieldAlert } from 'lucide-react';

const REASON_OPTIONS = [
  { value: 'misleading', label: 'Misleading description or unrealistic scope' },
  { value: 'commercial_work', label: 'Commercial unpaid work or wage replacement' },
  { value: 'unsafe', label: 'Safety, privacy, or campus policy violation' },
  { value: 'harassment', label: 'Inappropriate or abusive behavior' },
  { value: 'spam', label: 'Spam, advertising, or duplicate posting' },
  { value: 'other', label: 'Other concern' },
];

/**
 * ReportDialog Component
 *
 * Accessible modal allowing students and requesters to report a task or profile.
 * Submits to POST /api/reports with contract-compliant schema.
 */
export function ReportDialog({
  isOpen,
  onClose,
  targetType = 'project',
  targetId,
  targetTitle = '',
}) {
  const auth = useContext(AuthContext);
  const currentUser = auth?.user || null;
  const toast = useToast();

  const [reason, setReason] = useState('misleading');
  const [details, setDetails] = useState('');
  const [formError, setFormError] = useState('');

  const isSelf = Boolean(
    currentUser?.id &&
    targetId &&
    (currentUser.id === targetId || currentUser.studentId === targetId)
  );

  const reportMutation = useMutation({
    mutationFn: async () => {
      setFormError('');
      const canonicalReason = reason === 'commercial_work' ? 'other' : reason;
      return apiClient.post('/api/reports', {
        targetType: targetType === 'student' ? 'user' : targetType,
        targetId,
        reason: canonicalReason,
        details: details.trim() || undefined,
        note: details.trim() || undefined,
      });
    },
    onSuccess: () => {
      toast.success(
        'Thank you for helping keep campus projects safe. Our moderation team will review this report.',
        'Report Submitted'
      );
      setDetails('');
      setReason('misleading');
      setFormError('');
      onClose();
    },
    onError: (err) => {
      if (err?.code === 'CANNOT_REPORT_SELF') {
        setFormError('You cannot report your own task or profile.');
      } else if (err?.code === 'DUPLICATE_REPORT') {
        setFormError('You have already submitted an active report for this item.');
      } else if (err?.code === 'RATE_LIMITED') {
        setFormError('Too many reports submitted. Please wait before submitting another.');
      } else {
        setFormError(err?.message || 'Failed to submit report. Please try again.');
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSelf) return;
    if (!targetId) {
      setFormError('Missing target ID.');
      return;
    }
    reportMutation.mutate();
  };

  const readableType = targetType === 'user' || targetType === 'student' ? 'Profile' : 'Task';

  return (
    <Dialog
      isOpen={isOpen}
      onClose={() => {
        setFormError('');
        onClose();
      }}
      title={`Report ${readableType}`}
      description={`Submit a confidential report to campus moderators`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {targetTitle && (
          <div className="rounded-md border border-teal/15 bg-sand/60 p-3 text-xs text-[#4B5563]">
            Reporting: <strong className="text-ink font-semibold">{targetTitle}</strong>
          </div>
        )}

        {isSelf && (
          <div
            role="alert"
            className="rounded-md border border-amber/30 bg-amber/10 p-3 text-xs text-amber-900 flex items-center gap-2"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
            <span>You cannot report your own {readableType.toLowerCase()}.</span>
          </div>
        )}

        <div>
          <Select
            label="Reason for Report"
            id="report-reason-select"
            variant="light"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            options={REASON_OPTIONS}
            disabled={isSelf || reportMutation.isPending}
          />
        </div>

        <div>
          <Textarea
            label="Additional Details (Optional)"
            id="report-notes-textarea"
            variant="light"
            rows={3}
            maxLength={500}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Please provide specific context to help our moderation team review this report..."
            disabled={isSelf || reportMutation.isPending}
            hint={`${details.length}/500 characters. Reports are confidential and reviewed within 24 hours.`}
          />
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-md border border-danger/30 bg-danger/10 p-3 text-xs text-danger flex items-center gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-teal/10">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setFormError('');
              onClose();
            }}
            disabled={reportMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            size="sm"
            isLoading={reportMutation.isPending}
            disabled={isSelf || reportMutation.isPending}
            data-testid="submit-report-btn"
            leftIcon={<Flag className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Submit Report
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default ReportDialog;
