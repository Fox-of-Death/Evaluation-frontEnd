import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Bind strictly to loopback during local development
    host: '127.0.0.1',
    port: 5173,
    headers: {
      // TODO(security): Enforce strict nonce-based CSP, X-Frame-Options: DENY,
      // and X-Content-Type-Options: nosniff on the production web server/reverse proxy.
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
});
