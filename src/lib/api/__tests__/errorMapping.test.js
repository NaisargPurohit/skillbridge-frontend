import { describe, it, expect, vi } from 'vitest';
import { ERROR_MESSAGES, getErrorMessage } from '../errorMessages.js';
import { handleApiError, API_EVENTS, ApiError } from '../client.js';

describe('Error Mapping and Contract Error Codes', () => {
  const documentedCodes = [
    'INVALID_CREDENTIALS',
    'EMAIL_TAKEN',
    'TOKEN_EXPIRED',
    'INVALID_TOKEN',
    'USER_NOT_FOUND',
    'INSUFFICIENT_COINS',
    'PREMIUM_REQUIRED',
    'ALREADY_APPLIED',
    'NOT_YET_VISIBLE',
    'TASK_ALREADY_ASSIGNED',
    'REVISION_LIMIT_REACHED',
    'ALREADY_SUBMITTED',
    'FREEZE_LIMIT',
    'RATE_LIMITED',
    'ORG_NOT_VERIFIED',
    'VALIDATION_ERROR',
  ];

  it('provides documented human-readable mappings for every contract error code', () => {
    documentedCodes.forEach((code) => {
      expect(ERROR_MESSAGES[code], `Missing code mapping for ${code}`).toBeDefined();
      expect(ERROR_MESSAGES[code].title).toBeTruthy();
      expect(ERROR_MESSAGES[code].message).toBeTruthy();

      const mapped = getErrorMessage({ code });
      expect(mapped.title).toBe(ERROR_MESSAGES[code].title);
      expect(mapped.message).toBe(ERROR_MESSAGES[code].message);
    });
  });

  it('does not emit unauthorized redirect event on failed login attempt (INVALID_CREDENTIALS)', () => {
    const unauthSpy = vi.fn();
    window.addEventListener(API_EVENTS.UNAUTHORIZED, unauthSpy);

    const error = new ApiError('INVALID_CREDENTIALS', 'Incorrect email or password', null, 401);
    handleApiError(error, {}, '/api/auth/login');

    expect(unauthSpy).not.toHaveBeenCalled();
    window.removeEventListener(API_EVENTS.UNAUTHORIZED, unauthSpy);
  });

  it('emits unauthorized event on session expiry (TOKEN_EXPIRED / UNAUTHORIZED) for protected routes', () => {
    const unauthSpy = vi.fn();
    window.addEventListener(API_EVENTS.UNAUTHORIZED, unauthSpy);

    const error = new ApiError('TOKEN_EXPIRED', 'Your session has expired', null, 401);
    handleApiError(error, { skipAuthRedirect: true }, '/api/projects/my');

    expect(unauthSpy).toHaveBeenCalledTimes(1);
    window.removeEventListener(API_EVENTS.UNAUTHORIZED, unauthSpy);
  });

  it('emits PREMIUM_REQUIRED event on 403 premium required errors', () => {
    const premiumSpy = vi.fn();
    window.addEventListener(API_EVENTS.PREMIUM_REQUIRED, premiumSpy);

    const error = new ApiError('PREMIUM_REQUIRED', 'Premium required', { feature: 'ai_roadmap' }, 403);
    handleApiError(error, {}, '/api/ai/roadmap');

    expect(premiumSpy).toHaveBeenCalledTimes(1);
    expect(premiumSpy.mock.calls[0][0].detail).toEqual({ feature: 'ai_roadmap' });
    window.removeEventListener(API_EVENTS.PREMIUM_REQUIRED, premiumSpy);
  });

  it('maps fallback status codes to clear messages when code is generic', () => {
    expect(getErrorMessage({ status: 404 }).title).toBe('Not Found');
    expect(getErrorMessage({ status: 429 }).title).toBe('Please Slow Down');
    expect(getErrorMessage({ status: 500 }).title).toBe('Server Error');
  });
});
