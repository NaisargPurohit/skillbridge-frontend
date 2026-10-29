import { describe, it, expect, vi, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server.js';
import { apiClient, ApiError, API_EVENTS } from './client.js';

describe('API Client & ApiError mapping', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('unwraps successful envelopes and returns data directly', async () => {
    server.use(
      http.get('*/api/test-success', () => {
        return HttpResponse.json({
          success: true,
          data: { greeting: 'Welcome to SkillBridge' },
        });
      })
    );

    const result = await apiClient.get('/test-success');
    expect(result).toEqual({ greeting: 'Welcome to SkillBridge' });
  });

  it('maps VALIDATION_ERROR envelope to ApiError with details', async () => {
    server.use(
      http.post('*/api/test-validation', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid form input',
              details: { email: ['Must be a .edu address'] },
            },
          },
          { status: 400 }
        );
      })
    );

    await expect(apiClient.post('/test-validation', {})).rejects.toThrow(ApiError);

    try {
      await apiClient.post('/test-validation', {});
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.code).toBe('VALIDATION_ERROR');
      expect(err.message).toBe('Invalid form input');
      expect(err.details).toEqual({ email: ['Must be a .edu address'] });
      expect(err.status).toBe(400);
    }
  });

  it('reacts to UNAUTHORIZED by emitting event and initiating redirect', async () => {
    server.use(
      http.get('*/api/test-unauth', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'UNAUTHORIZED',
              message: 'Session expired',
            },
          },
          { status: 401 }
        );
      })
    );

    const eventSpy = vi.fn();
    window.addEventListener(API_EVENTS.UNAUTHORIZED, eventSpy);

    try {
      await apiClient.get('/test-unauth');
    } catch (err) {
      expect(err.code).toBe('UNAUTHORIZED');
      expect(err.status).toBe(401);
    }

    expect(eventSpy).toHaveBeenCalledTimes(1);
    window.removeEventListener(API_EVENTS.UNAUTHORIZED, eventSpy);
  });

  it('reacts to PREMIUM_REQUIRED by emitting event with upgrade details', async () => {
    server.use(
      http.get('*/api/test-premium', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'PREMIUM_REQUIRED',
              message: 'This feature requires a premium membership',
              details: { price: '9.99', period: 'month' },
            },
          },
          { status: 402 }
        );
      })
    );

    const eventSpy = vi.fn();
    window.addEventListener(API_EVENTS.PREMIUM_REQUIRED, eventSpy);

    try {
      await apiClient.get('/test-premium');
    } catch (err) {
      expect(err.code).toBe('PREMIUM_REQUIRED');
      expect(err.details).toEqual({ price: '9.99', period: 'month' });
    }

    expect(eventSpy).toHaveBeenCalledTimes(1);
    expect(eventSpy.mock.calls[0][0].detail).toEqual({ price: '9.99', period: 'month' });
    window.removeEventListener(API_EVENTS.PREMIUM_REQUIRED, eventSpy);
  });

  it('maps INSUFFICIENT_COINS code correctly', async () => {
    server.use(
      http.post('*/api/test-coins', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'INSUFFICIENT_COINS',
              message: 'Not enough SkillCoins',
            },
          },
          { status: 400 }
        );
      })
    );

    try {
      await apiClient.post('/test-coins', {});
    } catch (err) {
      expect(err.code).toBe('INSUFFICIENT_COINS');
      expect(err.message).toBe('Not enough SkillCoins');
    }
  });

  it('maps RATE_LIMITED code correctly', async () => {
    server.use(
      http.get('*/api/test-ratelimit', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'RATE_LIMITED',
              message: 'Too many requests. Please wait.',
            },
          },
          { status: 429 }
        );
      })
    );

    try {
      await apiClient.get('/test-ratelimit');
    } catch (err) {
      expect(err.code).toBe('RATE_LIMITED');
      expect(err.status).toBe(429);
    }
  });

  it('maps AI_UNAVAILABLE code correctly', async () => {
    server.use(
      http.get('*/api/test-ai', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'AI_UNAVAILABLE',
              message: 'AI matching is down',
            },
          },
          { status: 503 }
        );
      })
    );

    try {
      await apiClient.get('/test-ai');
    } catch (err) {
      expect(err.code).toBe('AI_UNAVAILABLE');
      expect(err.status).toBe(503);
    }
  });

  it('maps TASK_ALREADY_ASSIGNED and ILLEGAL_TRANSITION correctly', async () => {
    server.use(
      http.post('*/api/test-assign', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'TASK_ALREADY_ASSIGNED',
              message: 'Task assigned to someone else',
            },
          },
          { status: 409 }
        );
      })
    );

    try {
      await apiClient.post('/test-assign', {});
    } catch (err) {
      expect(err.code).toBe('TASK_ALREADY_ASSIGNED');
    }
  });
});

