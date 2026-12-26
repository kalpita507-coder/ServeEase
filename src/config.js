// ── Central runtime configuration ────────────────────────────────────────────
// Environment variables are read ONCE here. Only non-secret VITE_* values are
// exposed to the browser bundle — API keys, JWT secrets and DATABASE_URL must
// NEVER use the VITE_ prefix (they would ship to every visitor). See .env.example.

// `?? {}` keeps this module importable under plain Node (security tests);
// Vite statically replaces import.meta.env at build/dev time as usual.
const viteEnv = import.meta.env ?? {};
const rawApiBase = (viteEnv.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export const config = {
  appName: viteEnv.VITE_APP_NAME || 'ServeEase',
  apiBaseUrl: rawApiBase,
  environment: viteEnv.MODE || 'development',
  // Debug output is opt-in (dev only). Production builds drop it entirely.
  debug: viteEnv.DEV === true && viteEnv.VITE_DEBUG === 'true',
};

/**
 * Validate the configured API base URL.
 * Returns an error string, or '' when valid/unset. HTTPS is required except
 * for localhost development targets.
 */
export function validateApiBaseUrl() {
  if (!config.apiBaseUrl) return '';
  try {
    const url = new URL(config.apiBaseUrl);
    const isLocal = ['localhost', '127.0.0.1'].includes(url.hostname);
    if (url.protocol !== 'https:' && !(isLocal && url.protocol === 'http:')) {
      return 'VITE_API_BASE_URL must use HTTPS (HTTP is only allowed for localhost).';
    }
    return '';
  } catch {
    return 'VITE_API_BASE_URL is not a valid URL.';
  }
}

/** Debug logging, compiled out unless explicitly enabled in development. */
export function logDebug(...args) {
  if (config.debug) console.debug('[ServeEase]', ...args);
}
