// ── Secure API client ────────────────────────────────────────────────────────
// Single choke-point for all backend calls when the API is wired up:
//  • base URL validated (HTTPS required; see config.validateApiBaseUrl)
//  • Authorization: Bearer <token> attached when a session exists
//  • request timeout via AbortController (no hung requests)
//  • error bodies normalized — server internals never leak to the UI
//  • paths must be relative (no open-redirect / SSRF through user input)
//
// Today the app runs on a local store, so this client is used for the
// optional GET /health ping when VITE_API_BASE_URL is configured, and is
// ready to replace every local mutation handler without touching components.

import { config, validateApiBaseUrl } from '../config.js';
import { getAccessToken } from './session.js';

export async function apiFetch(path, { method = 'GET', body, token, timeoutMs = 10000, signal } = {}) {
  const configError = validateApiBaseUrl();
  if (configError) throw new Error('API is not configured securely.');

  if (typeof path !== 'string' || !path.startsWith('/')) {
    throw new Error('API path must be a relative path.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();
  signal?.addEventListener?.('abort', onAbort, { once: true });

  const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
  const accessToken = token ?? getAccessToken();
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  try {
    const res = await fetch(`${config.apiBaseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      credentials: 'same-origin',
    });
    if (!res.ok) {
      // Normalize: never surface stack traces or raw server payloads.
      const messages = {
        400: 'The request could not be processed.',
        401: 'Your session has expired. Please log in again.',
        403: 'You do not have permission to do that.',
        404: 'The requested resource was not found.',
        409: 'That action conflicts with the current state.',
        429: 'Too many requests. Please wait a moment and try again.',
      };
      throw new Error(messages[res.status] || 'Something went wrong. Please try again.');
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch (err) {
    if (err?.name === 'AbortError') throw new Error('The request timed out. Please check your connection.');
    throw err;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.('abort', onAbort);
  }
}
