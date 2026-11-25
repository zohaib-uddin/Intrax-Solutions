import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');

const ASSET_IMAGE_COPIES = [
  ['results.webp', 'agency_analytics_dashboard.jpg'],
  ['images.jfif', 'case_study_revenue_chart.jpg'],
  ['images1.jfif', 'case_study_meta_roas.jpg'],
  ['images2.jfif', 'brand_portfolio_showcase.jpg'],
];

const ENV_TEMPLATE = `# Intrax Solutions Production Environment (Hostinger PHP/HTML)
# Driver mode: auto | neon-http | pgsql | mysql | sqlite | json
# "auto" connects directly to Neon PostgreSQL when DATABASE_URL is set,
# otherwise uses MySQL (if DB_NAME & DB_USER are set) or zero-setup local SQLite/JSON.
DB_DRIVER=auto

# Neon PostgreSQL Connection String (copied from root .env if present during build)
DATABASE_URL=

# Optional Hostinger MySQL Credentials (used only if DATABASE_URL is empty)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=
DB_USER=
DB_PASSWORD=

# Admin Session & Authentication
SESSION_SECRET=
ADMIN_EMAIL=
ADMIN_PASSCODE=
SEED_ADMIN_PASSWORD=

# Optional Google Sheets Webhook & CORS Origin
GOOGLE_SHEETS_WEBHOOK_URL=
FRONTEND_ORIGIN=
`;

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyFileIfPresent(src, dest) {
  if (!fs.existsSync(src)) return false;
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
  return true;
}

function copyDirRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  ensureDir(destDir);
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function collectPublicUrls(dirPath, urlPrefix) {
  if (!fs.existsSync(dirPath)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectPublicUrls(full, `${urlPrefix}/${entry.name}`));
    } else {
      results.push(`${urlPrefix}/${entry.name}`);
    }
  }
  return results;
}

function parseEnvMap(rawText) {
  const map = new Map();
  for (const line of rawText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (key) map.set(key, val);
  }
  return map;
}

function prepareEnvFiles() {
  const rootEnvPath = path.join(rootDir, '.env');
  const distEnvPath = path.join(distDir, '.env');
  const distEnvExamplePath = path.join(distDir, '.env.example');

  fs.writeFileSync(distEnvExamplePath, ENV_TEMPLATE, 'utf8');

  if (fs.existsSync(rootEnvPath)) {
    const rootRaw = fs.readFileSync(rootEnvPath, 'utf8');
    const envMap = parseEnvMap(rootRaw);
    const lines = [];
    lines.push('# Intrax Solutions Hostinger Environment (generated from project .env)');
    if (!envMap.has('DB_DRIVER')) {
      lines.push('DB_DRIVER=auto');
    }
    for (const [k, v] of envMap.entries()) {
      lines.push(`${k}=${v}`);
    }
    if (!envMap.has('SESSION_SECRET') || !envMap.get('SESSION_SECRET')) {
      const dbUrl = envMap.get('DATABASE_URL') || '';
      if (!dbUrl) {
        lines.push(`SESSION_SECRET=${crypto.randomBytes(32).toString('hex')}`);
      }
    }
    fs.writeFileSync(distEnvPath, `${lines.join('\n')}\n`, 'utf8');
    console.log('[prepare-hosting] Copied root .env configuration into dist/.env');
  } else {
    fs.writeFileSync(distEnvPath, ENV_TEMPLATE, 'utf8');
    console.log('[prepare-hosting] Created dist/.env template (no root .env found)');
  }
}

function prepareStaticAssetsAndHtaccess() {
  copyFileIfPresent(path.join(publicDir, '.htaccess'), path.join(distDir, '.htaccess'));
  copyFileIfPresent(path.join(publicDir, 'logo.svg'), path.join(distDir, 'logo.svg')) ||
    copyFileIfPresent(path.join(rootDir, 'logo.svg'), path.join(distDir, 'logo.svg'));

  const distImagesDir = path.join(distDir, 'images');
  ensureDir(distImagesDir);
  for (const [srcName, outName] of ASSET_IMAGE_COPIES) {
    const publicSrc = path.join(publicDir, 'images', outName);
    const assetSrc = path.join(rootDir, 'src', 'assets', srcName);
    const dest = path.join(distImagesDir, outName);
    if (!copyFileIfPresent(publicSrc, dest)) {
      copyFileIfPresent(assetSrc, dest);
    }
  }

  // Ensure complete PHP API folder is present inside dist/api
  const publicApiDir = path.join(publicDir, 'api');
  const distApiDir = path.join(distDir, 'api');
  copyDirRecursive(publicApiDir, distApiDir);
  copyFileIfPresent(path.join(publicApiDir, '.htaccess'), path.join(distApiDir, '.htaccess'));

  // Ensure protected api/data directory exists with deny rules
  const distDataDir = path.join(distApiDir, 'data');
  ensureDir(distDataDir);
  fs.writeFileSync(
    path.join(distDataDir, '.htaccess'),
    `Options -Indexes\n<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n`,
    'utf8'
  );
  fs.writeFileSync(path.join(distDataDir, 'index.php'), "<?php http_response_code(403); exit;\n", 'utf8');
}

function generateServiceWorker() {
  const assetUrls = collectPublicUrls(path.join(distDir, 'assets'), '/assets');
  const imageUrls = collectPublicUrls(path.join(distDir, 'images'), '/images');
  const precacheUrls = Array.from(
    new Set(['/', '/index.html', '/logo.svg', ...assetUrls, ...imageUrls])
  );
  const cacheName = `intrax-solutions-${Date.now()}`;

  const swContent = `/* Intrax Solutions Service Worker */
const CACHE_NAME = '${cacheName}';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => Promise.resolve()))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve())))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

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
  console.log(`[prepare-hosting] Generated dist/sw.js with ${precacheUrls.length} precached URLs.`);
}

function main() {
  if (!fs.existsSync(distDir)) {
    throw new Error('dist/ directory not found. Run vite build first.');
  }
  prepareStaticAssetsAndHtaccess();
  prepareEnvFiles();
  generateServiceWorker();
  console.log('[prepare-hosting] Hostinger PHP/HTML bundle ready in dist/');
}

main();
