import React, { createContext, useContext, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const STYLES = {
  success: 'border-leaf/30 bg-leaf/10 text-[#15803d] dark:text-green-400 dark:bg-leaf/20',
  error: 'border-danger/30 bg-danger/10 text-danger dark:text-red-400 dark:bg-danger/20',
  warning: 'border-amber/30 bg-amber/10 text-[#B45309] dark:text-amber dark:bg-amber/20',
  info: 'border-teal/30 bg-brand-soft text-teal dark:bg-teal/20 dark:text-teal-soft',
};

/**
 * ToastProvider manages toast state and renders the toast portal container.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 5000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const newToast = { id, title, message, type };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }

      return id;
    },
    [removeToast]
  );

  const toast = {
    show: addToast,
    success: (message, title) => addToast({ type: 'success', message, title }),
    error: (message, title) => addToast({ type: 'error', message, title, duration: 7000 }),
    warning: (message, title) => addToast({ type: 'warning', message, title }),
    info: (message, title) => addToast({ type: 'info', message, title }),
    dismiss: removeToast,
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-live="polite"
            aria-atomic="false"
            className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
          >
            {toasts.map((item) => {
              const Icon = ICONS[item.type] || ICONS.info;
              const style = STYLES[item.type] || STYLES.info;
              const isAlert = item.type === 'error';

              return (
                <div
                  key={item.id}
                  role={isAlert ? 'alert' : 'status'}
                  className={`dark:border-teal-soft/20 animate-in slide-in-from-bottom-2 pointer-events-auto flex items-start gap-3 rounded-card border p-4 shadow-soft-lg backdrop-blur-md transition-all duration-micro ${style}`}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div className="flex-1 text-sm">
                    {item.title && (
                      <h4 className="font-semibold text-surface-text dark:text-sand">
                        {item.title}
                      </h4>
                    )}
                    <p className="text-surface-text/90 dark:text-sand/90 mt-0.5 text-xs">
                      {item.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss notification"
                    onClick={() => removeToast(item.id)}
                    className="rounded-full p-1 text-current opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

/**
 * useToast hook provides toast notification methods.
 */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a <ToastProvider>');
  }
  return context;
}

export default ToastProvider;
