/**
 * Maps server-side error responses to React Hook Form field errors or root error.
 *
 * @param {Error|Object} err - Error object thrown by apiClient (ApiError)
 * @param {Function} setError - React Hook Form setError function
 * @param {Function} [setRootError] - Optional state setter for root error message
 * @param {Object} [options]
 * @param {string} [options.defaultMessage] - Default error message
 * @returns {string|null} The root error message
 */
export function applyServerValidationErrors(err, setError, setRootError, options = {}) {
  const defaultMessage = options.defaultMessage || 'An unexpected error occurred. Please try again.';

  if (!err) return null;

  // Handle generic message for INVALID_CREDENTIALS
  if (err.code === 'INVALID_CREDENTIALS') {
    const message = 'Invalid email or password. Please try again.';
    if (setRootError) setRootError(message);
    return message;
  }

  // Handle VALIDATION_ERROR with field details mapping
  if (err.code === 'VALIDATION_ERROR' && err.details && typeof err.details === 'object') {
    let hasFieldErrors = false;
    for (const [field, messages] of Object.entries(err.details)) {
      const message = Array.isArray(messages) ? messages[0] : (messages ? String(messages) : null);
      if (message && typeof setError === 'function') {
        setError(field, {
          type: 'server',
          message,
        });
        hasFieldErrors = true;
      }
    }

    if (!hasFieldErrors && setRootError) {
      const msg = err.message || defaultMessage;
      setRootError(msg);
      return msg;
    }
    return err.message || null;
  }

  const message = err.message || defaultMessage;
  if (setRootError) {
    setRootError(message);
  }
  return message;
}
