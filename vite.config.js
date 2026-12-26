import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// ── Security headers (dev + preview; mirror in public/_headers / vercel.json
// for production hosting). Note: CSP allows ws: for Vite HMR in dev.
const buildCsp = (scriptSrc) => [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' ws: wss: https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = {
  'Content-Security-Policy': buildCsp("'self'"),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

export default defineConfig({
  plugins: [react()],
  // Core settings hardening:
  build: {
    sourcemap: false, // no source maps shipped to production
    chunkSizeWarningLimit: 600,
  },
  esbuild: {
    // Debug mode OFF in production: strip console.* and debugger statements.
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
  },
  server: {
    host: true, // all interfaces: localhost (IPv6) and 127.0.0.1 (IPv4) both work
    strictPort: true,
    // Dev only: Vite + @vitejs/plugin-react inject an inline preamble script;
    // a strict 'self'-only policy blocks it and React never mounts (white page).
    // Production/preview keep the strict policy above.
    headers: { ...securityHeaders, 'Content-Security-Policy': buildCsp("'self' 'unsafe-inline'") },
  },
  preview: {
    host: true,
    strictPort: true,
    headers: securityHeaders,
  },
});
