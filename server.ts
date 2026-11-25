import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import ExcelJS from 'exceljs';
import { asc, desc, eq, count } from 'drizzle-orm';
import { db, ensureTablesExist } from './db';
import {
  adminUsers,
  caseStudies,
  portfolios,
  testimonials,
  contactMessages,
  type CaseStudyMetric,
  type PortfolioStat,
} from './db/schema';
import {
  seedDatabaseIfEmpty,
  INITIAL_CASE_STUDIES,
  INITIAL_PORTFOLIOS,
  INITIAL_TESTIMONIALS,
} from './db/seed';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 3000);
const EXCEL_FILE_PATH = path.join(process.cwd(), 'contact_messages.xlsx');
const TOKEN_SECRET =
  process.env.SESSION_SECRET ||
  (process.env.DATABASE_URL
    ? crypto.createHmac('sha256', 'intrax-admin-session-v1').update(process.env.DATABASE_URL).digest('hex')
    : crypto.randomBytes(32).toString('hex'));
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days until explicit sign-out
const SESSION_COOKIE_NAME = 'intrax_admin_session';
const revokedJtis = new Set<string>();

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Optional CORS support when static dist/ is hosted on another domain (e.g. Hostinger) and points to this server via VITE_API_BASE_URL
const ALLOWED_ORIGINS = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (ALLOWED_ORIGINS.includes(origin) || ALLOWED_ORIGINS.includes('*'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Requested-With');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
  }
  return next();
});

const ASSET_IMAGE_MAP: Record<string, string> = {
  'agency_analytics_dashboard.jpg': 'results.webp',
  'case_study_revenue_chart.jpg': 'images.jfif',
  'case_study_meta_roas.jpg': 'images1.jfif',
  'brand_portfolio_showcase.jpg': 'images2.jfif',
};

app.get('/logo.svg', (_req, res, next) => {
  const logoPath = path.join(process.cwd(), 'logo.svg');
  if (fs.existsSync(logoPath)) {
    return res.sendFile(logoPath);
  }
  return next();
});

app.get('/images/:fileName', (req, res, next) => {
  const mapped = ASSET_IMAGE_MAP[path.basename(req.params.fileName)];
  if (mapped) {
    const assetPath = path.join(process.cwd(), 'src', 'assets', mapped);
    if (fs.existsSync(assetPath)) {
      return res.sendFile(assetPath);
    }
  }
  return next();
});

// ---------------- Security & Validation Helpers ----------------

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  jti: string;
  exp: number;
}

function signAdminToken(payload: Omit<TokenPayload, 'exp' | 'jti'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (!parsed.jti || revokedJtis.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isHttpsRequest(req: Request): boolean {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  return req.secure || forwardedProto === 'https' || process.env.NODE_ENV === 'production';
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const maxAgeSeconds = Math.floor(TOKEN_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttpsRequest(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (isHttpsRequest(req)) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.append('Set-Cookie', parts.join('; '));
}

function readSessionCookie(req: Request): string | null {
  const cookieHeader = typeof req.headers.cookie === 'string' ? req.headers.cookie : '';
  if (!cookieHeader) return null;
  for (const segment of cookieHeader.split(';')) {
    const eqIndex = segment.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = segment.slice(0, eqIndex).trim();
    if (key === SESSION_COOKIE_NAME) {
      const val = segment.slice(eqIndex + 1).trim();
      if (!val) return null;
      try {
        return decodeURIComponent(val);
      } catch {
        return null;
      }
    }
  }
  return null;
}

function passesCsrfCheck(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return true;
  }
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    return true;
  }
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (originHeader && hostHeader) {
    try {
      const originHost = new URL(originHeader).host;
      if (originHost === hostHeader) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

type AuthedRequest = express.Request & {
  admin?: TokenPayload;
};

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const cookieToken = readSessionCookie(req);
  const token = bearerToken || cookieToken || '';
  const usedCookieAuth = !bearerToken && Boolean(cookieToken);

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (usedCookieAuth && !passesCsrfCheck(req)) {
    return res.status(403).json({ error: 'Forbidden: CSRF verification failed' });
  }

  const decoded = verifyAdminToken(token);
  if (!decoded) {
    if (cookieToken) {
      clearSessionCookie(req, res);
    }
    return res.status(401).json({ error: 'Invalid or expired session' });
  }

  req.admin = decoded;
  return next();
}

function isSafeImageSource(value: unknown, allowEmpty = false): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/images/') && !trimmed.includes('..')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= 6_000_000;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_GRADIENTS = [
  'from-[#102B58] to-[#086CE8]',
  'from-[#086CE8] to-[#0B8FF3]',
  'from-[#102B58] to-[#0B8FF3]',
  'from-[#0D1524] to-[#086CE8]',
];

// ---------------- In-Memory Fallback Store (when DATABASE_URL is unset) ----------------

const memNow = () => new Date();
const memStore = {
  nextCaseStudyId: INITIAL_CASE_STUDIES.length + 1,
  nextPortfolioId: INITIAL_PORTFOLIOS.length + 1,
  nextTestimonialId: INITIAL_TESTIMONIALS.length + 1,
  nextMessageId: 1,
  nextAdminId: 1,
  adminUsers: [] as { id: number; name: string; email: string; passwordHash: string; createdAt: Date }[],
  caseStudies: INITIAL_CASE_STUDIES.map((cs, i) => ({
    id: i + 1,
    ...cs,
    createdAt: memNow(),
    updatedAt: memNow(),
  })),
  portfolios: INITIAL_PORTFOLIOS.map((pf, i) => ({
    id: i + 1,
    ...pf,
    slug: toSlug(pf.name),
    createdAt: memNow(),
    updatedAt: memNow(),
  })),
  testimonials: INITIAL_TESTIMONIALS.map((t, i) => ({
    id: i + 1,
    ...t,
    profileImage: null as string | null,
    createdAt: memNow(),
    updatedAt: memNow(),
  })),
  contactMessages: [] as (typeof contactMessages.$inferSelect)[],
};

// ---------------- Excel Persistence Helpers ----------------

async function appendContactRowToExcel(row: {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  syncedToSheet: boolean;
  createdAt: Date;
}): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  let worksheet: ExcelJS.Worksheet | undefined;

  if (fs.existsSync(EXCEL_FILE_PATH)) {
    await workbook.xlsx.readFile(EXCEL_FILE_PATH);
    worksheet = workbook.getWorksheet('Contact Messages') || workbook.worksheets[0];
  }

  if (!worksheet) {
    worksheet = workbook.addWorksheet('Contact Messages');
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Full Name', key: 'fullName', width: 25 },
      { header: 'Email', key: 'email', width: 32 },
      { header: 'Phone', key: 'phone', width: 22 },
      { header: 'Subject', key: 'subject', width: 30 },
      { header: 'Message', key: 'message', width: 55 },
      { header: 'Google Sheet Synced', key: 'syncedToSheet', width: 20 },
      { header: 'Submitted At', key: 'createdAt', width: 26 },
    ];
    worksheet.getRow(1).font = { bold: true };
  }

  worksheet.addRow({
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    syncedToSheet: row.syncedToSheet ? 'Yes' : 'No',
    createdAt: row.createdAt.toISOString(),
  });

  await workbook.xlsx.writeFile(EXCEL_FILE_PATH);
}

async function buildContactMessagesWorkbook(
  rows: (typeof contactMessages.$inferSelect)[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Intrax Solutions';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Contact Messages');
  worksheet.columns = [
    { header: 'ID', key: 'id', width: 10 },
    { header: 'Full Name', key: 'fullName', width: 25 },
    { header: 'Email', key: 'email', width: 32 },
    { header: 'Phone', key: 'phone', width: 22 },
    { header: 'Subject', key: 'subject', width: 30 },
    { header: 'Message', key: 'message', width: 55 },
    { header: 'Google Sheet Synced', key: 'syncedToSheet', width: 20 },
    { header: 'Submitted At', key: 'createdAt', width: 26 },
  ];

  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF102B58' },
  };

  for (const r of rows) {
    worksheet.addRow({
      id: r.id,
      fullName: r.fullName,
      email: r.email,
      phone: r.phone,
      subject: r.subject,
      message: r.message,
      syncedToSheet: r.syncedToSheet ? 'Yes' : 'No',
      createdAt: new Date(r.createdAt).toISOString(),
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

// ---------------- Public APIs ----------------

app.get('/api/health', async (_req, res) => {
  try {
    if (!db) {
      return res.json({
        status: 'ok',
        dbConfigured: false,
        mode: 'memory-fallback',
        caseStudiesCount: memStore.caseStudies.length,
      });
    }
    const [{ value: cs }] = await db.select({ value: count() }).from(caseStudies);
    return res.json({ status: 'ok', dbConfigured: true, caseStudiesCount: cs });
  } catch (err) {
    console.error('[Health Check Error]', err);
    return res.status(500).json({ status: 'error' });
  }
});

app.get('/api/case-studies', async (_req, res) => {
  if (!db) return res.json(memStore.caseStudies);
  try {
    const rows = await db.select().from(caseStudies).orderBy(asc(caseStudies.id));
    return res.json(rows);
  } catch (err) {
    console.error('[GET /api/case-studies Error]', err);
    return res.status(500).json({ error: 'Failed to load case studies' });
  }
});

app.get('/api/portfolios', async (_req, res) => {
  if (!db) return res.json(memStore.portfolios);
  try {
    const rows = await db.select().from(portfolios).orderBy(asc(portfolios.id));
    return res.json(rows);
  } catch (err) {
    console.error('[GET /api/portfolios Error]', err);
    return res.status(500).json({ error: 'Failed to load portfolios' });
  }
});

app.get('/api/testimonials', async (_req, res) => {
  if (!db) return res.json(memStore.testimonials);
  try {
    const rows = await db.select().from(testimonials).orderBy(asc(testimonials.id));
    return res.json(rows);
  } catch (err) {
    console.error('[GET /api/testimonials Error]', err);
    return res.status(500).json({ error: 'Failed to load testimonials' });
  }
});

app.post('/api/contact', async (req, res) => {
  const fullName = String(req.body?.fullName || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const phone = String(req.body?.phone || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return res.status(400).json({ error: 'Please provide a valid full name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (phone.length < 7 || phone.length > 40) {
    return res.status(400).json({ error: 'Please provide a valid phone number.' });
  }
  if (subject.length < 2 || subject.length > 200) {
    return res.status(400).json({ error: 'Please provide a message subject.' });
  }
  if (message.length < 5 || message.length > 5000) {
    return res.status(400).json({ error: 'Please enter a valid project message.' });
  }

  if (!db) {
    const created = {
      id: memStore.nextMessageId++,
      fullName,
      email,
      phone,
      subject,
      message,
      syncedToSheet: false,
      createdAt: new Date(),
    };
    memStore.contactMessages.unshift(created);
    return res.status(201).json({
      message: 'Message submitted successfully.',
      id: created.id,
      syncedToSheet: false,
    });
  }

  try {
    let syncedToSheet = false;
    const sheetWebhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();

    const [inserted] = await db
      .insert(contactMessages)
      .values({
        fullName,
        email,
        phone,
        subject,
        message,
        syncedToSheet: false,
      })
      .returning();

    if (sheetWebhookUrl && isSafeHttpUrl(sheetWebhookUrl)) {
      try {
        const sheetRes = await fetch(sheetWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: inserted.id,
            fullName,
            email,
            phone,
            subject,
            message,
            createdAt: inserted.createdAt.toISOString(),
          }),
          signal: AbortSignal.timeout(5000),
        });
        if (sheetRes.ok) {
          syncedToSheet = true;
          await db
            .update(contactMessages)
            .set({ syncedToSheet: true })
            .where(eq(contactMessages.id, inserted.id));
        }
      } catch (sheetErr) {
        console.warn('[Google Sheets Webhook Warning]', sheetErr);
      }
    }

    try {
      await appendContactRowToExcel({
        id: inserted.id,
        fullName: inserted.fullName,
        email: inserted.email,
        phone: inserted.phone,
        subject: inserted.subject,
        message: inserted.message,
        syncedToSheet,
        createdAt: new Date(inserted.createdAt),
      });
    } catch (excelErr) {
      console.warn('[Excel Append Warning]', excelErr);
    }

    return res.status(201).json({
      message: 'Message submitted successfully.',
      id: inserted.id,
      syncedToSheet,
    });
  } catch (err) {
    console.error('[POST /api/contact Error]', err);
    return res.status(500).json({ error: 'Failed to save your message. Please try again.' });
  }
});

// ---------------- Admin Authentication APIs ----------------

app.get('/api/admin/status', async (_req, res) => {
  const envPasscodeSet = Boolean((process.env.ADMIN_PASSCODE || '').trim());
  if (!db) {
    return res.json({
      needsClaim: memStore.adminUsers.length === 0 && !envPasscodeSet,
      envConfigured: envPasscodeSet,
    });
  }
  try {
    const [{ value: adminCount }] = await db.select({ value: count() }).from(adminUsers);
    return res.json({
      needsClaim: adminCount === 0 && !envPasscodeSet,
      envConfigured: envPasscodeSet,
    });
  } catch (err) {
    console.error('[GET /api/admin/status Error]', err);
    return res.status(500).json({ error: 'Failed to inspect admin status' });
  }
});

app.post('/api/admin/claim', async (req, res) => {
  const envPasscodeSet = Boolean((process.env.ADMIN_PASSCODE || '').trim());
  const name = String(req.body?.name || 'Admin').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid admin email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  if (!db) {
    if (memStore.adminUsers.length > 0 || envPasscodeSet) {
      return res.status(403).json({ error: 'Admin access is already configured. Please sign in.' });
    }
    const created = {
      id: memStore.nextAdminId++,
      name: name || 'Intrax Admin',
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date(),
    };
    memStore.adminUsers.push(created);
    const token = signAdminToken({
      sub: String(created.id),
      email: created.email,
      name: created.name,
    });
    setSessionCookie(req, res, token);
    return res.status(201).json({
      token,
      admin: { id: created.id, name: created.name, email: created.email },
    });
  }

  try {
    const [{ value: adminCount }] = await db.select({ value: count() }).from(adminUsers);

    if (adminCount > 0 || envPasscodeSet) {
      return res.status(403).json({ error: 'Admin access is already configured. Please sign in.' });
    }

    const passwordHash = hashPassword(password);
    const [created] = await db
      .insert(adminUsers)
      .values({ name: name || 'Intrax Admin', email, passwordHash })
      .returning();

    const token = signAdminToken({
      sub: String(created.id),
      email: created.email,
      name: created.name,
    });

    setSessionCookie(req, res, token);
    return res.status(201).json({
      token,
      admin: { id: created.id, name: created.name, email: created.email },
    });
  } catch (err) {
    console.error('[POST /api/admin/claim Error]', err);
    return res.status(500).json({ error: 'Failed to set up admin account' });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

    if (envPasscode && safeEqualStrings(password, envPasscode)) {
      if (!envEmail || safeEqualStrings(email, envEmail)) {
        const token = signAdminToken({
          sub: 'env-admin',
          email,
          name: 'Intrax Solutions Admin',
        });
        setSessionCookie(req, res, token);
        return res.json({
          token,
          admin: { id: 0, name: 'Intrax Solutions Admin', email },
        });
      }
    }

    if (!db) {
      const memAdmin = memStore.adminUsers.find((a) => a.email === email);
      if (!memAdmin || !verifyPassword(password, memAdmin.passwordHash)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
      const token = signAdminToken({
        sub: String(memAdmin.id),
        email: memAdmin.email,
        name: memAdmin.name,
      });
      setSessionCookie(req, res, token);
      return res.json({
        token,
        admin: { id: memAdmin.id, name: memAdmin.name, email: memAdmin.email },
      });
    }

    const found = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (found.length === 0 || !verifyPassword(password, found[0].passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const admin = found[0];
    const token = signAdminToken({
      sub: String(admin.id),
      email: admin.email,
      name: admin.name,
    });

    setSessionCookie(req, res, token);
    return res.json({
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });
  } catch (err) {
    console.error('[POST /api/admin/login Error]', err);
    return res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/api/admin/logout', (req, res) => {
  const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const cookieToken = readSessionCookie(req);

  if (!bearerToken && cookieToken && !passesCsrfCheck(req)) {
    return res.status(403).json({ error: 'Forbidden: CSRF verification failed' });
  }

  for (const candidate of [bearerToken, cookieToken]) {
    if (!candidate) continue;
    const decoded = verifyAdminToken(candidate);
    if (decoded?.jti) {
      revokedJtis.add(decoded.jti);
    }
  }

  clearSessionCookie(req, res);
  return res.json({ success: true });
});

app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res) => {
  const adminPayload = req.admin!;
  return res.json({
    admin: {
      id: Number(adminPayload.sub) || 0,
      name: adminPayload.name,
      email: adminPayload.email,
    },
  });
});

// ---------------- Admin Dashboard Stats ----------------

app.get('/api/admin/stats', requireAdmin, async (_req, res) => {
  if (!db) {
    return res.json({
      totalCaseStudies: memStore.caseStudies.length,
      totalPortfolios: memStore.portfolios.length,
      totalReviews: memStore.testimonials.length,
      totalMessages: memStore.contactMessages.length,
      recentMessages: memStore.contactMessages.slice(0, 5),
    });
  }
  try {
    const [[{ value: totalCaseStudies }], [{ value: totalPortfolios }], [{ value: totalReviews }], [{ value: totalMessages }]] =
      await Promise.all([
        db.select({ value: count() }).from(caseStudies),
        db.select({ value: count() }).from(portfolios),
        db.select({ value: count() }).from(testimonials),
        db.select({ value: count() }).from(contactMessages),
      ]);

    const recentMessages = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt))
      .limit(5);

    return res.json({
      totalCaseStudies,
      totalPortfolios,
      totalReviews,
      totalMessages,
      recentMessages,
    });
  } catch (err) {
    console.error('[GET /api/admin/stats Error]', err);
    return res.status(500).json({ error: 'Failed to load dashboard stats' });
  }
});

// ---------------- Admin Case Studies CRUD ----------------

app.post('/api/admin/case-studies', requireAdmin, async (req, res) => {
  const existingCount = db
    ? (await db.select({ id: caseStudies.id }).from(caseStudies)).length
    : memStore.caseStudies.length;
  const nextNum = String(existingCount + 1).padStart(2, '0');

  const title = String(req.body?.title || `Case Study ${nextNum}`).trim();
  const storyLabel = String(req.body?.storyLabel || `Success Story ${nextNum}`).trim();
  const code = String(req.body?.code || nextNum).trim();
  const badge = String(req.body?.badge || '').trim();
  const storeNameRaw = String(req.body?.storeName || '').trim();
  const storeName = storeNameRaw ? storeNameRaw : null;
  const period = String(req.body?.period || '').trim();
  const summary = String(req.body?.summary || '').trim();
  const image = String(req.body?.image || '').trim();
  const rawMetrics = Array.isArray(req.body?.metrics) ? req.body.metrics : [];

  if (!title || !badge || !summary) {
    return res.status(400).json({ error: 'Title, badge metric, and description are required.' });
  }
  if (!isSafeImageSource(image, false)) {
    return res.status(400).json({ error: 'Please provide a valid single image URL or upload an image.' });
  }

  const metrics: CaseStudyMetric[] = rawMetrics
    .map((m: any) => ({
      label: String(m?.label || '').trim(),
      value: String(m?.value || '').trim(),
    }))
    .filter((m: CaseStudyMetric) => m.label && m.value)
    .slice(0, 8);

  if (!db) {
    const created = {
      id: memStore.nextCaseStudyId++,
      code,
      storyLabel,
      title,
      badge,
      storeName,
      period,
      summary,
      image,
      metrics,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memStore.caseStudies.push(created);
    return res.status(201).json(created);
  }

  try {
    const [created] = await db
      .insert(caseStudies)
      .values({
        code,
        storyLabel,
        title,
        badge,
        storeName,
        period,
        summary,
        image,
        metrics,
      })
      .returning();

    return res.status(201).json(created);
  } catch (err) {
    console.error('[POST /api/admin/case-studies Error]', err);
    return res.status(500).json({ error: 'Failed to create case study' });
  }
});

app.put('/api/admin/case-studies/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid case study ID' });
  }

  const title = String(req.body?.title || '').trim();
  const storyLabel = String(req.body?.storyLabel || title).trim();
  const badge = String(req.body?.badge || '').trim();
  const storeNameRaw = String(req.body?.storeName || '').trim();
  const storeName = storeNameRaw ? storeNameRaw : null;
  const period = String(req.body?.period || '').trim();
  const summary = String(req.body?.summary || '').trim();
  const image = String(req.body?.image || '').trim();
  const rawMetrics = Array.isArray(req.body?.metrics) ? req.body.metrics : [];

  if (!title || !badge || !summary) {
    return res.status(400).json({ error: 'Title, badge, and summary are required.' });
  }
  if (!isSafeImageSource(image, false)) {
    return res.status(400).json({ error: 'Please provide a valid image.' });
  }

  const metrics: CaseStudyMetric[] = rawMetrics
    .map((m: any) => ({
      label: String(m?.label || '').trim(),
      value: String(m?.value || '').trim(),
    }))
    .filter((m: CaseStudyMetric) => m.label && m.value)
    .slice(0, 8);

  if (!db) {
    const idx = memStore.caseStudies.findIndex((c) => c.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Case study not found' });
    memStore.caseStudies[idx] = {
      ...memStore.caseStudies[idx],
      storyLabel,
      title,
      badge,
      storeName,
      period,
      summary,
      image,
      metrics,
      updatedAt: new Date(),
    };
    return res.json(memStore.caseStudies[idx]);
  }

  try {
    const [updated] = await db
      .update(caseStudies)
      .set({
        storyLabel,
        title,
        badge,
        storeName,
        period,
        summary,
        image,
        metrics,
        updatedAt: new Date(),
      })
      .where(eq(caseStudies.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Case study not found' });
    return res.json(updated);
  } catch (err) {
    console.error('[PUT /api/admin/case-studies/:id Error]', err);
    return res.status(500).json({ error: 'Failed to update case study' });
  }
});

app.delete('/api/admin/case-studies/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid case study ID' });
  }

  if (!db) {
    const idx = memStore.caseStudies.findIndex((c) => c.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Case study not found' });
    memStore.caseStudies.splice(idx, 1);
    return res.json({ deletedId: id });
  }

  try {
    const deleted = await db
      .delete(caseStudies)
      .where(eq(caseStudies.id, id))
      .returning({ id: caseStudies.id });
    if (deleted.length === 0) return res.status(404).json({ error: 'Case study not found' });
    return res.json({ deletedId: id });
  } catch (err) {
    console.error('[DELETE /api/admin/case-studies/:id Error]', err);
    return res.status(500).json({ error: 'Failed to delete case study' });
  }
});

// ---------------- Admin Portfolios CRUD ----------------

app.post('/api/admin/portfolios', requireAdmin, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim();
  const rawStats = Array.isArray(req.body?.stats) ? req.body.stats : [];
  const rawImages = Array.isArray(req.body?.images) ? req.body.images : [];

  if (!name) {
    return res.status(400).json({ error: 'Portfolio brand name is required.' });
  }

  const images = rawImages
    .map((img: unknown) => String(img || '').trim())
    .filter((img: string) => isSafeImageSource(img, false))
    .slice(0, 12);

  if (images.length === 0) {
    return res.status(400).json({ error: 'Please add at least one valid image.' });
  }

  const stats: PortfolioStat[] = rawStats
    .map((s: any) => ({
      value: String(s?.value || '').trim(),
      label: String(s?.label || '').trim(),
    }))
    .filter((s: PortfolioStat) => s.value && s.label)
    .slice(0, 8);

  if (!db) {
    const created = {
      id: memStore.nextPortfolioId++,
      name,
      slug: toSlug(name) || `brand-${Date.now()}`,
      description,
      stats,
      images,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memStore.portfolios.push(created);
    return res.status(201).json(created);
  }

  try {
    const [created] = await db
      .insert(portfolios)
      .values({
        name,
        slug: toSlug(name) || `brand-${Date.now()}`,
        description,
        stats,
        images,
      })
      .returning();

    return res.status(201).json(created);
  } catch (err) {
    console.error('[POST /api/admin/portfolios Error]', err);
    return res.status(500).json({ error: 'Failed to create portfolio entry' });
  }
});

app.put('/api/admin/portfolios/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid portfolio ID' });
  }

  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim();
  const rawStats = Array.isArray(req.body?.stats) ? req.body.stats : [];
  const rawImages = Array.isArray(req.body?.images) ? req.body.images : [];

  if (!name) {
    return res.status(400).json({ error: 'Brand name is required.' });
  }

  const images = rawImages
    .map((img: unknown) => String(img || '').trim())
    .filter((img: string) => isSafeImageSource(img, false))
    .slice(0, 12);

  if (images.length === 0) {
    return res.status(400).json({ error: 'Please include at least one valid image.' });
  }

  const stats: PortfolioStat[] = rawStats
    .map((s: any) => ({
      value: String(s?.value || '').trim(),
      label: String(s?.label || '').trim(),
    }))
    .filter((s: PortfolioStat) => s.value && s.label)
    .slice(0, 8);

  if (!db) {
    const idx = memStore.portfolios.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Portfolio item not found' });
    memStore.portfolios[idx] = {
      ...memStore.portfolios[idx],
      name,
      slug: toSlug(name) || `brand-${id}`,
      description,
      stats,
      images,
      updatedAt: new Date(),
    };
    return res.json(memStore.portfolios[idx]);
  }

  try {
    const [updated] = await db
      .update(portfolios)
      .set({
        name,
        slug: toSlug(name) || `brand-${id}`,
        description,
        stats,
        images,
        updatedAt: new Date(),
      })
      .where(eq(portfolios.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Portfolio item not found' });
    return res.json(updated);
  } catch (err) {
    console.error('[PUT /api/admin/portfolios/:id Error]', err);
    return res.status(500).json({ error: 'Failed to update portfolio item' });
  }
});

app.delete('/api/admin/portfolios/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid portfolio ID' });
  }

  if (!db) {
    const idx = memStore.portfolios.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Portfolio item not found' });
    memStore.portfolios.splice(idx, 1);
    return res.json({ deletedId: id });
  }

  try {
    const deleted = await db
      .delete(portfolios)
      .where(eq(portfolios.id, id))
      .returning({ id: portfolios.id });
    if (deleted.length === 0) return res.status(404).json({ error: 'Portfolio item not found' });
    return res.json({ deletedId: id });
  } catch (err) {
    console.error('[DELETE /api/admin/portfolios/:id Error]', err);
    return res.status(500).json({ error: 'Failed to delete portfolio item' });
  }
});

// ---------------- Admin Testimonials / Reviews CRUD ----------------

app.post('/api/admin/testimonials', requireAdmin, async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const role = String(req.body?.role || '').trim();
  const company = String(req.body?.company || '').trim();
  const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
  const text = String(req.body?.text || '').trim();
  const profileImageRaw = String(req.body?.profileImage || '').trim();
  const outcomeRaw = String(req.body?.outcome || '').trim();

  if (!name || !role || !text) {
    return res.status(400).json({ error: 'Client name, role, and review text are required.' });
  }
  if (profileImageRaw && !isSafeImageSource(profileImageRaw, true)) {
    return res.status(400).json({ error: 'Invalid profile image URL or upload format.' });
  }

  if (!db) {
    const avatarBg = AVATAR_GRADIENTS[memStore.testimonials.length % AVATAR_GRADIENTS.length];
    const created = {
      id: memStore.nextTestimonialId++,
      name,
      role,
      company,
      rating,
      text,
      profileImage: profileImageRaw || null,
      outcome: outcomeRaw || null,
      avatarBg,
      initials: getInitials(name),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memStore.testimonials.push(created);
    return res.status(201).json(created);
  }

  try {
    const [{ value: tCount }] = await db.select({ value: count() }).from(testimonials);
    const avatarBg = AVATAR_GRADIENTS[tCount % AVATAR_GRADIENTS.length];

    const [created] = await db
      .insert(testimonials)
      .values({
        name,
        role,
        company,
        rating,
        text,
        profileImage: profileImageRaw || null,
        outcome: outcomeRaw || null,
        avatarBg,
        initials: getInitials(name),
      })
      .returning();

    return res.status(201).json(created);
  } catch (err) {
    console.error('[POST /api/admin/testimonials Error]', err);
    return res.status(500).json({ error: 'Failed to create review' });
  }
});

app.put('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid review ID' });
  }

  const name = String(req.body?.name || '').trim();
  const role = String(req.body?.role || '').trim();
  const company = String(req.body?.company || '').trim();
  const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
  const text = String(req.body?.text || '').trim();
  const profileImageRaw = String(req.body?.profileImage || '').trim();
  const outcomeRaw = String(req.body?.outcome || '').trim();

  if (!name || !role || !text) {
    return res.status(400).json({ error: 'Name, role, and review message are required.' });
  }
  if (profileImageRaw && !isSafeImageSource(profileImageRaw, true)) {
    return res.status(400).json({ error: 'Invalid profile image URL or format.' });
  }

  if (!db) {
    const idx = memStore.testimonials.findIndex((t) => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Review not found' });
    memStore.testimonials[idx] = {
      ...memStore.testimonials[idx],
      name,
      role,
      company,
      rating,
      text,
      profileImage: profileImageRaw || null,
      outcome: outcomeRaw || null,
      initials: getInitials(name),
      updatedAt: new Date(),
    };
    return res.json(memStore.testimonials[idx]);
  }

  try {
    const [updated] = await db
      .update(testimonials)
      .set({
        name,
        role,
        company,
        rating,
        text,
        profileImage: profileImageRaw || null,
        outcome: outcomeRaw || null,
        initials: getInitials(name),
        updatedAt: new Date(),
      })
      .where(eq(testimonials.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Review not found' });
    return res.json(updated);
  } catch (err) {
    console.error('[PUT /api/admin/testimonials/:id Error]', err);
    return res.status(500).json({ error: 'Failed to update review' });
  }
});

app.delete('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid review ID' });
  }

  if (!db) {
    const idx = memStore.testimonials.findIndex((t) => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Review not found' });
    memStore.testimonials.splice(idx, 1);
    return res.json({ deletedId: id });
  }

  try {
    const deleted = await db
      .delete(testimonials)
      .where(eq(testimonials.id, id))
      .returning({ id: testimonials.id });
    if (deleted.length === 0) return res.status(404).json({ error: 'Review not found' });
    return res.json({ deletedId: id });
  } catch (err) {
    console.error('[DELETE /api/admin/testimonials/:id Error]', err);
    return res.status(500).json({ error: 'Failed to delete review' });
  }
});

// ---------------- Admin Contact Messages & Excel Export ----------------

app.get('/api/admin/messages', requireAdmin, async (_req, res) => {
  if (!db) return res.json(memStore.contactMessages);
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    return res.json(rows);
  } catch (err) {
    console.error('[GET /api/admin/messages Error]', err);
    return res.status(500).json({ error: 'Failed to load messages' });
  }
});

app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message ID' });
  }

  if (!db) {
    const idx = memStore.contactMessages.findIndex((m) => m.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Message not found' });
    memStore.contactMessages.splice(idx, 1);
    return res.json({ deletedId: id });
  }

  try {
    const deleted = await db
      .delete(contactMessages)
      .where(eq(contactMessages.id, id))
      .returning({ id: contactMessages.id });
    if (deleted.length === 0) return res.status(404).json({ error: 'Message not found' });
    return res.json({ deletedId: id });
  } catch (err) {
    console.error('[DELETE /api/admin/messages/:id Error]', err);
    return res.status(500).json({ error: 'Failed to delete message' });
  }
});

app.get('/api/admin/messages/export', requireAdmin, async (_req, res) => {
  try {
    const rows = db
      ? await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt))
      : memStore.contactMessages;
    const buffer = await buildContactMessagesWorkbook(rows);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="intrax-solutions-messages.xlsx"'
    );
    return res.send(buffer);
  } catch (err) {
    console.error('[GET /api/admin/messages/export Error]', err);
    return res.status(500).json({ error: 'Failed to generate Excel export' });
  }
});

// ---------------- Server Bootstrap ----------------

async function startServer() {
  try {
    await ensureTablesExist();
    await seedDatabaseIfEmpty();
  } catch (err) {
    console.error('[Neon Startup Bootstrap Error]', err);
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Intrax Solutions server running on http://localhost:${PORT}`);
  });
}

startServer();
