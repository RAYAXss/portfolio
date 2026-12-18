import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Content-Security-Policy en balise <meta> (GitHub Pages ne permet pas d'en-têtes).
 * Build seulement : le serveur de dev injecte ses propres scripts.
 * Les scripts écrits dans le HTML sont autorisés un par un, par leur hash, recalculé à chaque build.
 */
const csp = (): Plugin => ({
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      // Le navigateur calcule le hash avec des fins de ligne LF
      const page = html.replace(/\r\n/g, '\n');
      const hashes = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
        ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`
      );
      const policy = [
        "default-src 'none'",
        `script-src 'self' ${hashes.join(' ')}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ].join('; ');
      return page.replace(
        /<meta charset="UTF-8" \/>/,
        (charset) => `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`
      );
    },
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  base: '/portfolio/',
  plugins: [react(), csp()],
  build: {
    // 404.html : page d'erreur servie par GitHub Pages
    rolldownOptions: { input: ['index.html', '404.html'] },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
