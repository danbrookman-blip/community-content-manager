import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Community Content Manager — built on Airship/Toggle tokens.
// Token CSS, app.css and all icon/logo assets live in /public so the
// `url(assets/icons/…)` references (in both app.css and inline JSX styles)
// resolve relative to the document root exactly as in the design handoff.
export default defineConfig({
  // Relative base so the build works under a GitHub Pages project subpath
  // (https://<user>.github.io/community-content-manager/) as well as at a domain root.
  base: './',
  plugins: [react()],
  server: { port: 5174 },
});
