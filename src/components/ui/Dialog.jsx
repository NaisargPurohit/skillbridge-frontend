import React, { useEffect, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Dialog provides an accessible modal with focus trap, ESC closing, and focus restoration.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Controlled open state.
 * @param {Function} props.onClose - Callback triggered when requesting dialog closure.
 * @param {string} props.title - Accessible dialog title.
 * @param {string} [props.description] - Supplementary dialog description.
 * @param {React.ReactNode} props.children - Modal content.
 * @param {'sm' | 'md' | 'lg' | 'xl'} [props.size='md'] - Maximum modal width.
 * @param {boolean} [props.closeOnBackdrop=true] - Dismiss modal on backdrop click.
 * @param {string} [props.className=''] - Additional class names for dialog panel.
 */
export function Dialog({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  closeOnBackdrop = true,
  className = '',
}) {
  const dialogRef = useRef(null);
  const previouslyFocusedElement = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  useEffect(() => {
    if (isOpen) {
      previouslyFocusedElement.current = document.activeElement;

      // Prevent background scrolling
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      // Auto-focus first focusable element or dialog container if focus is not already inside
      const timer = setTimeout(() => {
        if (!dialogRef.current) return;
        if (dialogRef.current.contains(document.activeElement)) return;
        const focusable = dialogRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0) {
          focusable[0].focus();
        } else {
          dialogRef.current.focus();
        }
      }, 50);

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onCloseRef.current?.();
          return;
        }

        // Focus trap
        if (e.key === 'Tab' && dialogRef.current) {
          const focusable = Array.from(
            dialogRef.current.querySelectorAll(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          );

          if (focusable.length === 0) {
            e.preventDefault();
            return;
          }

          const first = focusable[0];
          const last = focusable[focusable.length - 1];

          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      document.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        document.removeEventListener('keydown', handleKeyDown);
        clearTimeout(timer);
        // Restore focus to original element
        if (
          previouslyFocusedElement.current &&
          typeof previouslyFocusedElement.current.focus === 'function'
        ) {
          previouslyFocusedElement.current.focus();
        }
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="presentation"
    >
      {/* Backdrop */}
      <div
        className="bg-ink/70 animate-in fade-in fixed inset-0 backdrop-blur-sm transition-opacity duration-micro"
        onClick={closeOnBackdrop ? () => onClose?.() : undefined}
        aria-hidden="true"
      />

      {/* Dialog Surface */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={`dark:border-teal-soft/20 animate-in zoom-in-95 relative z-10 w-full rounded-card border border-surface-border bg-white p-6 shadow-soft-lg duration-micro dark:bg-[#132B29] ${
          sizeClasses[size] || sizeClasses.md
        } ${className}`.trim()}
      >
        <div className="flex items-start justify-between gap-4 pb-4">
          <div>
            {title && (
              <h2
                id={titleId}
                className="font-display text-xl font-bold text-surface-text dark:text-sand"
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                id={descriptionId}
                className="dark:text-teal-soft/80 mt-1 text-sm text-surface-muted"
              >
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="hover:bg-surface-border/50 dark:text-sand/70 rounded-chip p-2 text-surface-muted hover:text-surface-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal dark:hover:bg-white/10 dark:hover:text-sand"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-2">{children}</div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
}

export default Dialog;
