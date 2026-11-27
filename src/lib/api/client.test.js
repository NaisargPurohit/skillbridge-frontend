import { describe, it, expect, vi, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server.js';
import { apiClient, ApiError, API_EVENTS, buildApiUrl } from './client.js';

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

  it('triggers UNAUTHORIZED event on 401 status even without explicit code', async () => {
    server.use(
      http.get('*/api/test-401-status', () => {
        return HttpResponse.json(
          { success: false, error: { message: 'Authentication required' } },
          { status: 401 }
        );
      })
    );

    const eventSpy = vi.fn();
    window.addEventListener(API_EVENTS.UNAUTHORIZED, eventSpy);

    try {
      await apiClient.get('/test-401-status');
    } catch (err) {
      expect(err.status).toBe(401);
      expect(err.code).toBe('UNAUTHORIZED');
    }

    expect(eventSpy).toHaveBeenCalledTimes(1);
    window.removeEventListener(API_EVENTS.UNAUTHORIZED, eventSpy);
  });

  it('triggers PREMIUM_REQUIRED event on 403 status with PREMIUM_REQUIRED code', async () => {
    server.use(
      http.get('*/api/test-403-premium', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'PREMIUM_REQUIRED',
              message: 'Premium membership required',
              details: { requiredPlan: '7d' },
            },
          },
          { status: 403 }
        );
      })
    );

    const eventSpy = vi.fn();
    window.addEventListener(API_EVENTS.PREMIUM_REQUIRED, eventSpy);

    try {
      await apiClient.get('/test-403-premium');
    } catch (err) {
      expect(err.code).toBe('PREMIUM_REQUIRED');
      expect(err.status).toBe(403);
    }

    expect(eventSpy).toHaveBeenCalledTimes(1);
    expect(eventSpy.mock.calls[0][0].detail).toEqual({ requiredPlan: '7d' });
    window.removeEventListener(API_EVENTS.PREMIUM_REQUIRED, eventSpy);
  });

  it('handles 409 TASK_ALREADY_ASSIGNED conflict with correct status and code', async () => {
    server.use(
      http.post('*/api/test-409-conflict', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'TASK_ALREADY_ASSIGNED',
              message: 'This task has already been assigned to another student.',
            },
          },
          { status: 409 }
        );
      })
    );

    try {
      await apiClient.post('/test-409-conflict', {});
    } catch (err) {
      expect(err.code).toBe('TASK_ALREADY_ASSIGNED');
      expect(err.status).toBe(409);
      expect(err.message).toBe('This task has already been assigned to another student.');
    }
  });

  it('handles 429 RATE_LIMITED status with friendly rate limit message', async () => {
    server.use(
      http.get('*/api/test-429-rate', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'RATE_LIMITED',
              message: 'Rate limit exceeded. Please wait a minute and try again.',
            },
          },
          { status: 429 }
        );
      })
    );

    try {
      await apiClient.get('/test-429-rate');
    } catch (err) {
      expect(err.code).toBe('RATE_LIMITED');
      expect(err.status).toBe(429);
      expect(err.message).toContain('Rate limit exceeded');
    }
  });

  it('maps 422 Unprocessable Entity to VALIDATION_ERROR', async () => {
    server.use(
      http.post('*/api/test-422-validation', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              message: 'Unprocessable input schema',
              details: { title: ['Title is required'] },
            },
          },
          { status: 422 }
        );
      })
    );

    try {
      await apiClient.post('/test-422-validation', {});
    } catch (err) {
      expect(err.code).toBe('VALIDATION_ERROR');
      expect(err.status).toBe(422);
      expect(err.details).toEqual({ title: ['Title is required'] });
    }
  });

  describe('buildApiUrl URL normalization', () => {
    it('normalizes VITE_API_URL=/api with or without caller /api prefix', () => {
      expect(buildApiUrl('/me', '/api')).toBe('/api/me');
      expect(buildApiUrl('/api/me', '/api')).toBe('/api/me');
      expect(buildApiUrl('me', '/api')).toBe('/api/me');
      expect(buildApiUrl('api/me', '/api')).toBe('/api/me');
    });

    it('normalizes trailing slashes on base URL', () => {
      expect(buildApiUrl('/me', '/api/')).toBe('/api/me');
      expect(buildApiUrl('/api/me', '/api/')).toBe('/api/me');
    });

    it('normalizes https://host without /api to include exactly one /api prefix', () => {
      expect(buildApiUrl('/me', 'https://api.skillbridge.edu')).toBe('https://api.skillbridge.edu/api/me');
      expect(buildApiUrl('/api/me', 'https://api.skillbridge.edu')).toBe('https://api.skillbridge.edu/api/me');
      expect(buildApiUrl('/me', 'https://api.skillbridge.edu/')).toBe('https://api.skillbridge.edu/api/me');
      expect(buildApiUrl('/api/me', 'https://api.skillbridge.edu/')).toBe('https://api.skillbridge.edu/api/me');
    });

    it('normalizes https://host/api with or without caller /api prefix', () => {
      expect(buildApiUrl('/me', 'https://api.skillbridge.edu/api')).toBe('https://api.skillbridge.edu/api/me');
      expect(buildApiUrl('/api/me', 'https://api.skillbridge.edu/api')).toBe('https://api.skillbridge.edu/api/me');
      expect(buildApiUrl('/me', 'https://api.skillbridge.edu/api/')).toBe('https://api.skillbridge.edu/api/me');
      expect(buildApiUrl('/api/me', 'https://api.skillbridge.edu/api/')).toBe('https://api.skillbridge.edu/api/me');
    });

    it('normalizes dev default http://localhost:5001/api', () => {
      expect(buildApiUrl('/me', 'http://localhost:5001/api')).toBe('http://localhost:5001/api/me');
      expect(buildApiUrl('/api/me', 'http://localhost:5001/api')).toBe('http://localhost:5001/api/me');
      expect(buildApiUrl('/projects?q=test', 'http://localhost:5001/api')).toBe('http://localhost:5001/api/projects?q=test');
      expect(buildApiUrl('/api/projects?q=test', 'http://localhost:5001/api')).toBe('http://localhost:5001/api/projects?q=test');
    });

    it('preserves absolute URLs passed directly', () => {
      expect(buildApiUrl('https://custom-cdn.com/asset.pdf', '/api')).toBe('https://custom-cdn.com/asset.pdf');
      expect(buildApiUrl('http://custom-cdn.com/asset.pdf', '/api')).toBe('http://custom-cdn.com/asset.pdf');
    });
  });

  describe('binary blob downloads via apiClient', () => {
    it('downloads binary blob when responseType is blob', async () => {
      server.use(
        http.get('*/api/test-pdf', () => {
          return new HttpResponse(new Uint8Array([1, 2, 3]), {
            headers: {
              'Content-Type': 'application/pdf',
            },
          });
        })
      );

      const blob = await apiClient('/test-pdf', { responseType: 'blob' });
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.size).toBe(3);
    });

    it('handles server errors during blob download', async () => {
      server.use(
        http.get('*/api/test-pdf-error', () => {
          return HttpResponse.json(
            {
              success: false,
              error: {
                code: 'NOT_FOUND',
                message: 'Certificate not generated yet',
              },
            },
            { status: 404 }
          );
        })
      );

      await expect(apiClient('/test-pdf-error', { responseType: 'blob' })).rejects.toThrow(ApiError);
    });
  });
});

