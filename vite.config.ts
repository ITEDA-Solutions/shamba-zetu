/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

/**
 * Emits a tiny service worker that precaches every file of the build.
 * Hand-written on purpose: no Workbox runtime on low-end phones.
 */
function serviceWorker(): Plugin {
  return {
    name: 'shamba-zetu-sw',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const assets = ['./', ...files.map((f) => `./${f}`), './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
      const version = createHash('sha256').update(files.sort().join('|')).digest('hex').slice(0, 12);
      const source = `const CACHE = 'sz-${version}';
const ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never stores the old start page.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).catch(() => req.mode === 'navigate' ? caches.match('./') : Response.error())));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

/**
 * Adds a Content Security Policy to the built app: only our own scripts run, and the
 * only place the app may send anything is the opt-in count receiver, when one is set.
 * GitHub Pages can't send headers, so it goes in a meta tag.
 */
function contentSecurityPolicy(): Plugin {
  const count = process.env.VITE_COUNT_URL ?? '';
  const connect = ["'self'"];
  if (count) {
    const u = new URL(count);
    if (u.protocol !== 'https:') throw new Error('VITE_COUNT_URL must be an https address');
    connect.push(u.origin);
    // Apps Script answers a web app request with a redirect to this host.
    if (u.hostname === 'script.google.com') connect.push('https://script.googleusercontent.com');
  }
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    `connect-src ${connect.join(' ')}`,
    "manifest-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  return {
    name: 'shamba-zetu-csp',
    apply: 'build',
    transformIndexHtml: (html) => html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`),
  };
}

export default defineConfig({
  root: 'app',
  base: './',
  publicDir: 'public',
  plugins: [preact(), serviceWorker(), contentSecurityPolicy()],
  define: { __APP_VERSION__: JSON.stringify(version), __COUNT_URL__: JSON.stringify(process.env.VITE_COUNT_URL ?? '') },
  build: {
    outDir: '../dist/app',
    emptyOutDir: true,
    target: 'es2020',
    sourcemap: false,
    modulePreload: { polyfill: false },
  },
  test: {
    root: '.',
    include: ['app/src/**/*.test.ts'],
    environment: 'node',
  },
});
