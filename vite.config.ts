import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// Link previews (WhatsApp, Instagram, Facebook) need an absolute image URL. On Vercel the
// production address is known at build time; SITE_URL (e.g. a custom domain) wins if set.
function siteOrigin(): Plugin {
  const raw = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  const origin = raw.replace(/\/+$/, '');
  return { name: 'site-origin', transformIndexHtml: (html) => html.replaceAll('%SITE_ORIGIN%', origin) };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), siteOrigin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
