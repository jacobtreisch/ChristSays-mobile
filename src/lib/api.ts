import { trackApiFailure } from './analytics';
import { config } from './config';
import { loadTokens, saveTokens } from './tokens';
import type { AuthResult } from './types';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

type Options = { method?: string; body?: unknown; form?: FormData; auth?: boolean; signal?: AbortSignal };

let onSignedOut: (() => void) | null = null;
/** The auth provider registers this so a dead refresh token sends the user back to sign-in. */
export function setSignedOutHandler(handler: (() => void) | null) {
  onSignedOut = handler;
}

let refreshing: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  const tokens = await loadTokens();
  if (!tokens) return false;
  const res = await fetch(`${config.apiUrl}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refreshToken: tokens.refreshToken }),
  }).catch(() => null);
  if (!res) return false; // offline: keep the tokens and try again later
  if (!res.ok) {
    await saveTokens(null);
    onSignedOut?.();
    return false;
  }
  const result = (await res.json()) as AuthResult;
  await saveTokens(result.tokens);
  return true;
}

/** Calls the API. Adds the access token, refreshes it once on a 401, and turns errors into ApiError. */
export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const method = opts.method ?? (opts.body !== undefined || opts.form ? 'POST' : 'GET');
  const send = async () => {
    const headers: Record<string, string> = { accept: 'application/json' };
    if (opts.body !== undefined) headers['content-type'] = 'application/json';
    if (opts.auth !== false) {
      const tokens = await loadTokens();
      if (tokens) headers.authorization = `Bearer ${tokens.accessToken}`;
    }
    return fetch(`${config.apiUrl}/api/v1${path}`, {
      method,
      headers,
      body: opts.form ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
      signal: opts.signal,
    });
  };

  let res: Response;
  try {
    res = await send();
  } catch (e) {
    // A cancelled request (the user typed on in Ask, or left the screen) isn't a failure.
    if (!(e instanceof Error && e.name === 'AbortError')) trackApiFailure(method, path, 0, 'network');
    throw new ApiError(0, 'network', `Can't reach the server at ${config.apiUrl}. Check your connection.`);
  }

  if (res.status === 401 && opts.auth !== false) {
    refreshing ??= refreshTokens().finally(() => (refreshing = null));
    if (await refreshing) res = await send();
  }

  if (res.status === 204 || res.status === 202 && res.headers.get('content-length') === '0') return undefined as T;
  const text = await res.text();
  const data = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    trackApiFailure(method, path, res.status, data?.error ?? 'error');
    throw new ApiError(res.status, data?.error ?? 'error', data?.message ?? 'Something went wrong. Try again.');
  }
  return data as T;
}

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error) return e.message;
  return 'Something went wrong. Try again.';
}
