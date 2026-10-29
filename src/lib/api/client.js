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
export function handleApiError(error, options = {}) {
  if (typeof window === 'undefined') return;

  // React to UNAUTHORIZED
  if (error.code === 'UNAUTHORIZED') {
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
 * Standard fetch wrapper for SkillBridge backend.
 *
 * @param {string} endpoint - Path relative to base API URL or absolute URL
 * @param {RequestInit & { skipAuthRedirect?: boolean, skipErrorToast?: boolean }} [options={}]
 * @returns {Promise<any>}
 */
export async function apiClient(endpoint, options = {}) {
  const envUrl = import.meta.env?.VITE_API_URL || '/api';
  const baseUrl = envUrl.replace(/\/+$/, '');

  const url =
    endpoint.startsWith('http://') || endpoint.startsWith('https://')
      ? endpoint
      : `${baseUrl}/${endpoint.replace(/^\/+/, '')}`;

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
  } catch (networkError) {
    const error = new ApiError(
      'NETWORK_ERROR',
      networkError.message || 'Network request failed. Please check your connection.',
      null,
      0
    );
    handleApiError(error, options);
    throw error;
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
  } else {
    // Non-JSON response text
    try {
      const text = await response.text();
      if (text) {
        payload = { message: text };
      }
    } catch {
      payload = null;
    }
  }

  // Handle envelope success
  if (response.ok) {
    if (payload && typeof payload === 'object' && 'success' in payload) {
      if (payload.success) {
        return payload.data;
      }
      // Success is false despite 2xx status code
      const code = payload.error?.code || 'UNEXPECTED_ERROR';
      const message = payload.error?.message || 'Server indicated an error occurred.';
      const details = payload.error?.details || null;
      const error = new ApiError(code, message, details, response.status);
      handleApiError(error, options);
      throw error;
    }
    return payload;
  }

  // Handle failure HTTP status
  let code = 'HTTP_ERROR';
  let message = response.statusText || `Request failed with status ${response.status}`;
  let details = null;

  if (payload && payload.error) {
    code = payload.error.code || code;
    message = payload.error.message || message;
    details = payload.error.details || null;
  } else if (response.status === 401) {
    code = 'UNAUTHORIZED';
    message = 'Authentication required. Please sign in.';
  } else if (response.status === 403) {
    code = 'FORBIDDEN';
    message = 'You do not have permission to perform this action.';
  } else if (response.status === 404) {
    code = 'NOT_FOUND';
    message = 'The requested resource was not found.';
  }

  const error = new ApiError(code, message, details, response.status);
  handleApiError(error, options);
  throw error;
}

apiClient.get = (endpoint, options) => apiClient(endpoint, { ...options, method: 'GET' });
apiClient.post = (endpoint, body, options) =>
  apiClient(endpoint, { ...options, method: 'POST', body });
apiClient.put = (endpoint, body, options) =>
  apiClient(endpoint, { ...options, method: 'PUT', body });
apiClient.patch = (endpoint, body, options) =>
  apiClient(endpoint, { ...options, method: 'PATCH', body });
apiClient.delete = (endpoint, options) => apiClient(endpoint, { ...options, method: 'DELETE' });

export default apiClient;

