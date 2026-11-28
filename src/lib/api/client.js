/**
 * SkillBridge API Client
 *
 * Implements fetch wrapper with credentials include, base URL configuration,
 * standard envelope parsing, ApiError handling, and central response interceptors.
 */

export class ApiError extends Error {
  /**
   * @param {string} code - Machine-readable error code (e.g. UNAUTHORIZED, PREMIUM_REQUIRED)
   * @param {string} message - Human-readable message
   * @param {any} [details=null] - Context-specific error payload (validation maps, pricing details)
   * @param {number} [status=500] - HTTP status code
   */
  constructor(code, message, details = null, status = 500) {
    super(message || code || 'An unexpected API error occurred');
    this.name = 'ApiError';
    this.code = code || 'UNKNOWN_ERROR';
    this.details = details;
    this.status = status;
  }
}

export const API_EVENTS = {
  PREMIUM_REQUIRED: 'skillbridge:premium-required',
  API_ERROR: 'skillbridge:api-error',
  UNAUTHORIZED: 'skillbridge:unauthorized',
};

let devMockWarningEmitted = false;

/**
 * Checks whether a network error happened because mock service worker is not active in development.
 */
function isMockNotRunningDevFailure() {
  if (!import.meta.env?.DEV) return false;
  if (typeof window === 'undefined') return false;
  return window.__MSW_ACTIVE__ !== true;
}

/**
 * Redirects the user to the login screen, preserving current location in returnTo.
 *
 * @param {string} [returnTo] - Optional explicit return URL
 */
export function redirectToLogin(returnTo) {
  if (typeof window === 'undefined') return;
  const currentPath = window.location.pathname;
  if (currentPath === '/login' || currentPath === '/register') return;

  // In jsdom unit test environment, location.assign triggers JSDOM not-implemented error
  if (typeof navigator !== 'undefined' && navigator.userAgent?.includes('jsdom')) {
    return;
  }

  const targetPath = returnTo || `${currentPath}${window.location.search}`;
  const loginUrl = `/login?returnTo=${encodeURIComponent(targetPath)}`;

  try {
    if (typeof window.location.assign === 'function') {
      window.location.assign(loginUrl);
    } else {
      window.location.href = loginUrl;
    }
  } catch {
    // Fallback if environment restricts navigation
  }
}

/**
 * Central handler that reacts to specific API error codes.
 *
 * @param {ApiError} error
 * @param {Object} [options]
 * @param {boolean} [options.skipAuthRedirect=false]
 * @param {boolean} [options.skipErrorToast=false]
 */
export function handleApiError(error, options = {}, endpoint = '') {
  if (typeof window === 'undefined') return;

  const isLoginAttempt =
    error.code === 'INVALID_CREDENTIALS' ||
    (typeof endpoint === 'string' && (endpoint.includes('/auth/login') || endpoint.includes('/auth/register')));

  // React to UNAUTHORIZED or 401 status (redirect only when previously authenticated, not on failed login attempts)
  if ((error.code === 'UNAUTHORIZED' || error.status === 401 || error.code === 'TOKEN_EXPIRED') && !isLoginAttempt) {
    window.dispatchEvent(new CustomEvent(API_EVENTS.UNAUTHORIZED, { detail: error }));
    if (!options.skipAuthRedirect) {
      redirectToLogin();
    }
  }

  // React to PREMIUM_REQUIRED: emit event to open upgrade dialog
  if (error.code === 'PREMIUM_REQUIRED') {
    window.dispatchEvent(
      new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
        detail: error.details,
      })
    );
  }

  // Suppress global error toast if request failed solely because mocks are not running in DEV
  if (error.code === 'NETWORK_ERROR' && isMockNotRunningDevFailure()) {
    if (!devMockWarningEmitted) {
      devMockWarningEmitted = true;
      console.warn(
        '[SkillBridge Dev] API request failed because Mock Service Worker (MSW) is not running and no backend server responded. ' +
          'Set VITE_USE_MOCKS=true in .env and ensure public/mockServiceWorker.js exists (npx msw init public/ --save). ' +
          'Global error toasts for unmocked network failures are suppressed in development.'
      );
    }
    return;
  }

  // Emit generic API error event for global toast unless suppressed
  if (!options.skipErrorToast) {
    window.dispatchEvent(
      new CustomEvent(API_EVENTS.API_ERROR, {
        detail: error,
      })
    );
  }
}

/**
 * Normalizes an API endpoint and base URL so that exactly one `/api` prefix
 * exists across all VITE_API_URL configurations and caller conventions.
 *
 * @param {string} endpoint - The requested endpoint path or full URL
 * @param {string} [customBaseUrl] - Optional base URL override (defaults to VITE_API_URL)
 * @returns {string} The fully resolved URL
 */
export function buildApiUrl(endpoint, customBaseUrl) {
  if (!endpoint) return '';
  if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
    return endpoint;
  }

  const defaultApiUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.DEV
      ? 'http://localhost:5001/api'
      : '/api';

  const rawBase =
    customBaseUrl !== undefined
      ? customBaseUrl
      : (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || defaultApiUrl;

  const trimmedBase = (rawBase || '/api').trim().replace(/\/+$/, '');
  const baseHasApi = /(?:^|\/)api$/i.test(trimmedBase);
  const normalizedBase = baseHasApi ? trimmedBase : `${trimmedBase}/api`;

  let cleanEndpoint = endpoint.trim().replace(/^\/+/, '');
  if (/^api(?:\/|$)/i.test(cleanEndpoint)) {
    cleanEndpoint = cleanEndpoint.replace(/^api(?:\/|$)/i, '');
  }

  return cleanEndpoint ? `${normalizedBase}/${cleanEndpoint}` : normalizedBase;
}

/**
 * Standard fetch wrapper for SkillBridge backend.
 *
 * @param {string} endpoint - Path relative to base API URL or absolute URL
 * @param {RequestInit & { skipAuthRedirect?: boolean, skipErrorToast?: boolean, responseType?: 'json' | 'blob', asBlob?: boolean }} [options={}]
 * @returns {Promise<any>}
 */
export async function apiClient(endpoint, options = {}) {
  const url = buildApiUrl(endpoint);

  const headers = new Headers(options.headers || {});
  let body = options.body;

  if (body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof Blob)) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    body = JSON.stringify(body);
  }

  const fetchOptions = {
    ...options,
    credentials: options.credentials || 'include',
    headers,
    body,
  };

  let response;
  try {
    response = await fetch(url, fetchOptions);
  } catch {
    const error = new ApiError(
      'NETWORK_ERROR',
      'Unable to connect to the server. Please check your network connection.',
      null,
      0
    );
    handleApiError(error, options, endpoint);
    throw error;
  }

  // Handle binary / blob response
  if (options.responseType === 'blob' || options.asBlob) {
    if (!response.ok) {
      let errorMessage = response.statusText || 'Failed to download file';
      try {
        const errorJson = await response.json();
        errorMessage = errorJson?.error?.message || errorMessage;
      } catch {
        // Not JSON
      }
      const error = new ApiError('SERVER_ERROR', errorMessage, null, response.status);
      handleApiError(error, options, endpoint);
      throw error;
    }
    return await response.blob();
  }

  // Parse JSON response safely
  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  // Handle standard envelope { success: true, data: ... } or raw data
  if (response.ok) {
    if (payload && typeof payload === 'object' && 'success' in payload) {
      if (payload.success) {
        return payload.data;
      }
      // Success is false despite HTTP 2xx
      const error = new ApiError(
        payload.error?.code || 'UNKNOWN_ERROR',
        payload.error?.message || 'The server returned an unsuccessful response.',
        payload.error?.details || null,
        response.status
      );
      handleApiError(error, options, endpoint);
      throw error;
    }
    return payload !== null ? payload : response;
  }

  // Handle HTTP error statuses
  const errorCode = payload?.error?.code || mapStatusToCode(response.status);
  const errorMessage = payload?.error?.message || response.statusText || 'API request failed';
  const errorDetails = payload?.error?.details || null;

  const error = new ApiError(errorCode, errorMessage, errorDetails, response.status);
  handleApiError(error, options, endpoint);
  throw error;
}

/**
 * Maps standard HTTP status codes to machine-readable error codes.
 *
 * @param {number} status
 * @returns {string}
 */
function mapStatusToCode(status) {
  switch (status) {
    case 400:
    case 422:
      return 'VALIDATION_ERROR';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CONFLICT';
    case 429:
      return 'RATE_LIMITED';
    case 503:
      return 'AI_UNAVAILABLE';
    default:
      return 'SERVER_ERROR';
  }
}

// Convenience HTTP methods
apiClient.get = (endpoint, options = {}) => apiClient(endpoint, { ...options, method: 'GET' });
apiClient.post = (endpoint, body, options = {}) =>
  apiClient(endpoint, { ...options, method: 'POST', body });
apiClient.put = (endpoint, body, options = {}) =>
  apiClient(endpoint, { ...options, method: 'PUT', body });
apiClient.patch = (endpoint, body, options = {}) =>
  apiClient(endpoint, { ...options, method: 'PATCH', body });
apiClient.delete = (endpoint, options = {}) =>
  apiClient(endpoint, { ...options, method: 'DELETE' });

export default apiClient;
