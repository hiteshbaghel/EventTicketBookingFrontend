import type { ApiError } from './types';

export const TOKEN_STORAGE_KEY = 'etb_auth_token';
export const USER_STORAGE_KEY = 'etb_auth_user';

export class ApiRequestError extends Error {
  status: number;
  requestId?: string;

  constructor(status: number, message: string, requestId?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.requestId = requestId;
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return (
    configured && configured.trim()
      ? configured.trim()
      : 'https://eventticketbooking-4.onrender.com'
  ).replace(/\/+$/, '');
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

function createRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, 40);
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`.slice(0, 40);
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
  skipAuth?: boolean;
  requestId?: string;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const baseUrl = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  const requestId = (options.requestId ?? createRequestId()).slice(0, 40);

  const token = options.skipAuth
    ? null
    : (options.token !== undefined ? options.token : localStorage.getItem(TOKEN_STORAGE_KEY));

  const headers: Record<string, string> = {
    'X-Request-Id': requestId,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network error';
    throw new ApiRequestError(0, `Unable to reach API server (${message})`, requestId);
  }

  const responseRequestId = response.headers.get('X-Request-Id');

  let parsedBody: unknown = null;
  if (response.status !== 204) {
    const rawText = await response.text();
    if (rawText) {
      try {
        parsedBody = JSON.parse(rawText);
      } catch {
        parsedBody = rawText;
      }
    }
  }

  if (!response.ok) {
    const apiErr = (typeof parsedBody === 'object' && parsedBody !== null ? parsedBody : {}) as Partial<ApiError>;
    const errMessage = apiErr.message || response.statusText || `Request failed with status ${response.status}`;
    const errRequestId = apiErr.requestId || responseRequestId || requestId;

    const isPublicAuthEndpoint =
      normalizedPath === '/api/auth/login' || normalizedPath === '/api/auth/register';

    if (response.status === 401 && !isPublicAuthEndpoint && unauthorizedHandler) {
      unauthorizedHandler();
    }

    throw new ApiRequestError(response.status, errMessage, errRequestId);
  }

  return parsedBody as T;
}
