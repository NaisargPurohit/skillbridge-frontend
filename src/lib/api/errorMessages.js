/**
 * SkillBridge Backend Contract Error Codes and Human-Readable Messages.
 * Source of truth: docs/backend-contract/openapi.yaml & API.md
 */

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: {
    status: 401,
    title: 'Invalid Credentials',
    message: 'Incorrect email or password. Please verify your credentials and try again.',
  },
  EMAIL_TAKEN: {
    status: 409,
    title: 'Email Already In Use',
    message: 'An account with this email address already exists. Please sign in or use a different email.',
  },
  TOKEN_EXPIRED: {
    status: 401,
    title: 'Session Expired',
    message: 'Your session has expired. Please log in again to continue.',
  },
  INVALID_TOKEN: {
    status: 400,
    title: 'Invalid Link or Token',
    message: 'This link or verification token is invalid or has expired.',
  },
  USER_NOT_FOUND: {
    status: 404,
    title: 'User Not Found',
    message: 'The requested user profile was not found.',
  },
  INSUFFICIENT_COINS: {
    status: 409,
    title: 'Insufficient SkillCoins',
    message: 'You do not have enough SkillCoins to complete this action. Complete micro-tasks to earn more!',
  },
  PREMIUM_REQUIRED: {
    status: 403,
    title: 'SkillBridge Plus Required',
    message: 'This feature requires an active SkillBridge Plus membership or pass.',
  },
  ALREADY_APPLIED: {
    status: 400,
    title: 'Already Applied',
    message: 'You have already submitted an application for this task.',
  },
  NOT_YET_VISIBLE: {
    status: 403,
    title: 'Early Access Window',
    message: 'This task is currently in early access for Premium members and will open to all students shortly.',
  },
  TASK_ALREADY_ASSIGNED: {
    status: 409,
    title: 'Task Unavailable',
    message: 'This task has already been assigned to another student. Explore other active opportunities!',
  },
  REVISION_LIMIT_REACHED: {
    status: 409,
    title: 'Revision Limit Reached',
    message: 'The maximum revision limit for this task has been reached.',
  },
  ALREADY_SUBMITTED: {
    status: 409,
    title: 'Already Submitted',
    message: 'You have already submitted feedback or deliverables for this project.',
  },
  FREEZE_LIMIT: {
    status: 409,
    title: 'Streak Freeze Limit',
    message: 'You have reached the maximum number of streak freezes available.',
  },
  RATE_LIMITED: {
    status: 429,
    title: 'Please Slow Down',
    message: 'You have made too many requests recently. Please wait a minute and try again.',
  },
  ORG_NOT_VERIFIED: {
    status: 403,
    title: 'Organisation Not Verified',
    message: 'Your campus organisation is pending administrative verification before tasks can be published.',
  },
  VALIDATION_ERROR: {
    status: 400,
    title: 'Validation Notice',
    message: 'Please check your inputs and ensure all required fields are filled out correctly.',
  },
  FORBIDDEN: {
    status: 403,
    title: 'Access Denied',
    message: 'You do not have permission to access this resource.',
  },
  UNAUTHORIZED: {
    status: 401,
    title: 'Authentication Required',
    message: 'Please sign in to continue.',
  },
  NOT_FOUND: {
    status: 404,
    title: 'Not Found',
    message: 'The requested resource was not found.',
  },
  NETWORK_ERROR: {
    status: 0,
    title: 'Connection Lost',
    message: 'Unable to connect to the server. Please check your network connection.',
  },
};

/**
 * Returns a human-friendly title and message for any API error.
 * Uses contract error code first, falling back to HTTP status or the error's message.
 *
 * @param {import('./client.js').ApiError | { code?: string, status?: number, message?: string }} error
 * @returns {{ title: string, message: string }}
 */
export function getErrorMessage(error) {
  if (!error) {
    return { title: 'Error', message: 'An unexpected error occurred.' };
  }

  const codeEntry = error.code && ERROR_MESSAGES[error.code];
  if (codeEntry) {
    return {
      title: codeEntry.title,
      message: error.message && error.message !== error.code ? error.message : codeEntry.message,
    };
  }

  // Fallback by status code
  if (error.status === 401) {
    return { title: 'Authentication Required', message: error.message || 'Please sign in to continue.' };
  }
  if (error.status === 403) {
    return { title: 'Access Denied', message: error.message || 'You do not have permission to access this resource.' };
  }
  if (error.status === 404) {
    return { title: 'Not Found', message: error.message || 'The requested resource was not found.' };
  }
  if (error.status === 409) {
    return { title: 'Conflict', message: error.message || 'The requested operation conflicts with current state.' };
  }
  if (error.status === 429) {
    return { title: 'Please Slow Down', message: error.message || 'Too many requests. Please wait a moment.' };
  }
  if (error.status >= 500) {
    return { title: 'Server Error', message: 'An internal server error occurred. Please try again later.' };
  }

  return {
    title: 'Action Failed',
    message: error.message || 'Something went wrong. Please try again.',
  };
}
