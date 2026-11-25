import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const phpBackendDir = path.join(rootDir, 'php-backend');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDirRecursive(src, dest) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function collectRelativeUrls(dir, prefix) {
  if (!fs.existsSync(dir)) return [];
  const urls = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      urls.push(...collectRelativeUrls(full, `${prefix}/${entry.name}`));
    } else {
      urls.push(`${prefix}/${entry.name}`);
    }
  }
  return urls;
}

if (!fs.existsSync(distDir)) {
  console.error('[Hostinger Build] dist/ directory does not exist. Run vite build first.');
  process.exit(1);
}

// 1. Copy .htaccess, .env, .env.example, and api/ PHP backend into dist/
fs.copyFileSync(path.join(phpBackendDir, '.htaccess'), path.join(distDir, '.htaccess'));
fs.copyFileSync(path.join(phpBackendDir, '.env'), path.join(distDir, '.env'));
fs.copyFileSync(path.join(phpBackendDir, '.env'), path.join(distDir, '.env.example'));
copyDirRecursive(path.join(phpBackendDir, 'api'), path.join(distDir, 'api'));

// 2. Generate dist/sw.js with exact built assets + /api/ network-only bypass
const assetUrls = collectRelativeUrls(path.join(distDir, 'assets'), '/assets');
const imageUrls = collectRelativeUrls(path.join(distDir, 'images'), '/images');
const precacheUrls = Array.from(
  new Set([
    '/',
    '/index.html',
    '/manifest.webmanifest',
    '/logo.svg',
    ...assetUrls,
    ...imageUrls,
  ])
);

const cacheVersion = `intrax-solutions-${Date.now()}`;
const swContent = `/* Intrax Solutions Service Worker - Auto-generated on build */
const CACHE_NAME = '${cacheVersion}';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch(() => Promise.resolve());
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache PHP API responses or admin exports
  if (url.pathname.startsWith('/api/')) return;

  // Navigation requests: network-first with offline SPA fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Static assets: cache-first with background refresh
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
`;

fs.writeFileSync(path.join(distDir, 'sw.js'), swContent, 'utf8');

console.log(
  `[Hostinger Build] Prepared dist/ with index.html, ${assetUrls.length} assets, sw.js, .htaccess, .env, and PHP api/ (${precacheUrls.length} precached URLs).`
);
