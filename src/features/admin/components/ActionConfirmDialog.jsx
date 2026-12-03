import React, { useState, useEffect } from 'react';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { AlertTriangle } from 'lucide-react';

/**
 * ActionConfirmDialog
 *
 * An accessible confirmation dialog for destructive or moderated actions
 * (e.g. reject organisation, remove content, suspend user, warn, dismiss).
 * Enforces a required note or reason, maintains focus during typing,
 * and surfaces server-side field validation errors.
 */
export function ActionConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  inputLabel = 'Note',
  inputPlaceholder = 'Provide detailed justification...',
  confirmLabel = 'Confirm Action',
  confirmVariant = 'primary',
  isDestructive = false,
  isLoading = false,
  fieldName = 'note',
}) {
  const [value, setValue] = useState('');
  const [clientError, setClientError] = useState('');
  const [serverError, setServerError] = useState('');

  // Reset state when dialog opens or closes
  useEffect(() => {
    if (isOpen) {
      setValue('');
      setClientError('');
      setServerError('');
    }
  }, [isOpen]);

  const handleChange = (e) => {
    setValue(e.target.value);
    if (clientError) setClientError('');
    if (serverError) setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = value.trim();

    if (!trimmed) {
      setClientError(`Please provide a ${inputLabel.toLowerCase()}.`);
      return;
    }

    try {
      await onConfirm(trimmed);
      onClose();
    } catch (err) {
      // Map server error by field (e.g. err.details.reason or err.details.note)
      const fieldMsg = err?.details?.[fieldName] || err?.details?.reason || err?.details?.note;
      if (fieldMsg) {
        setServerError(Array.isArray(fieldMsg) ? fieldMsg[0] : fieldMsg);
      } else if (err?.message) {
        setServerError(err.message);
      } else {
        setServerError('An unexpected error occurred. Please try again.');
      }
    }
  };

  const activeError = clientError || serverError;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={isLoading ? () => {} : onClose}
      title={title}
      description={description}
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {isDestructive && (
          <div
            role="note"
            className="border-danger/20 bg-danger/5 flex items-start gap-3 rounded-lg border p-3 text-sm text-danger dark:text-red-400"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="font-body text-xs text-danger dark:text-red-400">
              This is a high-impact moderation action. Please ensure the rationale is clearly
              documented for audit records.
            </p>
          </div>
        )}

        <Textarea
          id="action-dialog-note"
          label={inputLabel}
          variant="light"
          required
          rows={3}
          value={value}
          onChange={handleChange}
          placeholder={inputPlaceholder}
          error={activeError}
          disabled={isLoading}
          hint="Required for moderation records and transparency."
        />

        <div className="flex flex-col-reverse justify-end gap-2 pt-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant={isDestructive ? 'danger' : confirmVariant}
            isLoading={isLoading}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
