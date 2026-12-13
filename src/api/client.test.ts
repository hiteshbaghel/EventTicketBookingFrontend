import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiRequestError,
  TOKEN_STORAGE_KEY,
  apiRequest,
  getApiBaseUrl,
  setUnauthorizedHandler,
} from './client';
import { buildEventSearchQuery, deleteEvent } from './events';

describe('apiRequest & client contract', () => {
  beforeEach(() => {
    localStorage.clear();
    setUnauthorizedHandler(null);
    vi.restoreAllMocks();
  });

  it('attaches Authorization Bearer token and X-Request-Id', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-secret-token');

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 2, email: 'alice@example.com', role: 'USER' }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'X-Request-Id': 'req-echo-123',
        },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const data = await apiRequest<{ id: number; email: string; role: string }>('/api/auth/me', {
      requestId: 'req-echo-123',
    });

    expect(data).toEqual({ id: 2, email: 'alice@example.com', role: 'USER' });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers['Authorization']).toBe('Bearer jwt-secret-token');
    expect(headers['X-Request-Id']).toBe('req-echo-123');
  });

  it('handles 204 No Content without attempting JSON parse', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'admin-jwt');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, {
        status: 204,
        headers: { 'X-Request-Id': 'del-1' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(deleteEvent(5)).resolves.toBeNull();
  });

  it('parses ApiError JSON and invokes unauthorizedHandler on 401 for protected endpoints', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 401,
            message: 'Authentication required',
            requestId: 'err-401',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(apiRequest('/api/events')).rejects.toMatchObject({
      name: 'ApiRequestError',
      status: 401,
      message: 'Authentication required',
      requestId: 'err-401',
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does NOT invoke unauthorizedHandler on 401 from /api/auth/login', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 401,
            message: 'Invalid email or password',
            requestId: 'login-401',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(
      apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: 'a@b.com', password: 'wrong' },
        skipAuth: true,
      }),
    ).rejects.toBeInstanceOf(ApiRequestError);

    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('omits empty query parameters in buildEventSearchQuery', () => {
    const qs = buildEventSearchQuery({
      name: 'rock',
      venue: '   ',
      category: 'CONCERT',
      minPrice: 500,
      maxPrice: '',
    });

    expect(qs).toBe('name=rock&category=CONCERT&minPrice=500');
  });

  it('uses deployed Render backend URL as default base URL without trailing slash', () => {
    expect(getApiBaseUrl()).toBe('https://eventticketbooking-4.onrender.com');
  });
});
