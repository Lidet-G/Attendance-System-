import { API_BASE } from './env';
import { ApiError, buildApiError } from './errors';
import { readSession } from './token';

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | undefined>;
  signal?: AbortSignal;
  /** Login call: a 401 means "wrong credentials", not "session expired". */
  isLogin?: boolean;
}

let onUnauthorized: (() => void) | null = null;
let onForbidden: ((message: string) => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

export function setForbiddenHandler(handler: ((message: string) => void) | null): void {
  onForbidden = handler;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${API_BASE}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

/**
 * Single entry point for every API call.
 * - Always sends the Bearer token when a session exists (also on endpoints the server leaves public).
 * - Never throws anything but ApiError (or an AbortError when the caller cancels).
 */
export async function request<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal, isLogin = false } = options;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const session = readSession();
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw ApiError.network();
  }

  const text = await response.text();
  let json: unknown;
  let isJson = false;
  if (text) {
    try {
      json = JSON.parse(text);
      isJson = true;
    } catch {
      isJson = false;
    }
  }

  if (!response.ok) {
    const error = buildApiError({ status: response.status, json, isJson, text });
    if (response.status === 401 && !isLogin) onUnauthorized?.();
    if (response.status === 403) onForbidden?.(error.message);
    throw error;
  }

  if (!isJson) {
    throw new ApiError({
      status: response.status,
      kind: 'parse',
      message: 'The server sent a response the app could not read.',
    });
  }

  return json as T;
}

/** Path segment encoder: Amharic IDs (መርሐ/0001/19) and class names contain "/" and spaces. */
export const seg = (value: string): string => encodeURIComponent(value);
