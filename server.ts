import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { createDefaultUniverseSeed } from './server/seedData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'zaraansari07uiy@gmail.com').trim().toLowerCase();

const FIREBASE_CONFIG_FILE = path.resolve(__dirname, 'firebase-applet-config.json');
function readFirebaseProjectId(): string {
  try {
    if (!fs.existsSync(FIREBASE_CONFIG_FILE)) return '';
    const parsed = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_FILE, 'utf8')) as {
      projectId?: string;
    };
    return typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
  } catch {
    return '';
  }
}
const FIREBASE_PROJECT_ID = readFirebaseProjectId();

// Single configurable server-side secret passcode for the romantic message vault
const SECRET_CONFIG = {
  passcode: (process.env.SECRET_SECTION_PASSWORD || '251026').trim(),
};

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const GALLERY_FILE = path.resolve(DATA_DIR, 'gallery.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');
const UNIVERSE_FILE = path.resolve(DATA_DIR, 'universe.json');
const WISHES_FILE = path.resolve(DATA_DIR, 'wishes.json');
const REASONS_PROGRESS_FILE = path.resolve(DATA_DIR, 'reasons_progress.json');
const SECRET_SPACE_FILE = path.resolve(DATA_DIR, 'secret_space.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

type GalleryLayout = 'grid' | 'scrapbook' | 'polaroid';
type GalleryColumns = 2 | 3 | 4;

interface PhotoItem {
  id: string;
  url: string;
  title: string;
  caption: string;
  description: string;
  dateLabel?: string;
}

interface GalleryData {
  layout: GalleryLayout;
  columns: GalleryColumns;
  sectionTitle: string;
  sectionSubtitle: string;
  photos: PhotoItem[];
  updatedAt: string;
}

interface AuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

const DEFAULT_GALLERY: GalleryData = {
  layout: 'polaroid',
  columns: 3,
  sectionTitle: 'Our Little Gallery of Moments',
  sectionSubtitle:
    'Every glance, quiet laugh, and twilight memory saved here just for you, Zarnish.',
  updatedAt: new Date().toISOString(),
  photos: [
    {
      id: 'seed-wisteria',
      url: '/src/assets/images/memory_wisteria_walk_1797572573645.jpg',
      title: 'Under the Lavender Vines',
      caption: 'Walking hand in hand when the sky turns soft violet.',
      description:
        'Even an ordinary evening feels like a scene from a fairy tale whenever I am walking beside you, Cutu.',
      dateLabel: 'Twilight Stroll',
    },
    {
      id: 'seed-stargazing',
      url: '/src/assets/images/memory_stargazing_picnic_1797572571259.jpg',
      title: 'Stargazing & Warm Tea',
      caption: 'A million stars overhead, yet you are the only light I notice.',
      description:
        'Quiet conversations, warm cups, and the kind of peace I only ever find with you.',
      dateLabel: 'Night Sky',
    },
    {
      id: 'seed-letters',
      url: '/src/assets/images/memory_love_letters_1797572574115.jpg',
      title: 'Lilac Roses & Notes',
      caption: 'Little words written from the heart and tied in ribbon.',
      description:
        'If I saved every note I wanted to write you, Zarnish, they would fill a whole library.',
      dateLabel: 'Keepsakes',
    },
    {
      id: 'seed-lake',
      url: '/src/assets/images/memory_moonlit_lake_1797572571664.jpg',
      title: 'Moonlit Horizon',
      caption: 'Calm waters reflecting all the soft colors of us.',
      description:
        'Looking forward to every quiet sunset and every bright morning still waiting for us.',
      dateLabel: 'Forever Dusk',
    },
  ],
};

function readGallery(): GalleryData {
  try {
    if (!fs.existsSync(GALLERY_FILE)) {
      fs.writeFileSync(GALLERY_FILE, JSON.stringify(DEFAULT_GALLERY, null, 2), 'utf8');
      return DEFAULT_GALLERY;
    }
    const raw = fs.readFileSync(GALLERY_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<GalleryData>;
    return {
      layout:
        parsed.layout === 'grid' ||
        parsed.layout === 'scrapbook' ||
        parsed.layout === 'polaroid'
          ? parsed.layout
          : 'polaroid',
      columns:
        parsed.columns === 2 || parsed.columns === 3 || parsed.columns === 4
          ? parsed.columns
          : 3,
      sectionTitle:
        typeof parsed.sectionTitle === 'string' && parsed.sectionTitle.trim()
          ? parsed.sectionTitle
          : DEFAULT_GALLERY.sectionTitle,
      sectionSubtitle:
        typeof parsed.sectionSubtitle === 'string'
          ? parsed.sectionSubtitle
          : DEFAULT_GALLERY.sectionSubtitle,
      photos: Array.isArray(parsed.photos) ? parsed.photos : DEFAULT_GALLERY.photos,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return DEFAULT_GALLERY;
  }
}

function writeGallery(data: GalleryData): void {
  const tempFile = `${GALLERY_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, GALLERY_FILE);
}

type UniverseSeed = ReturnType<typeof createDefaultUniverseSeed>;

function readUniverse(): UniverseSeed {
  const fallback = createDefaultUniverseSeed();
  try {
    if (!fs.existsSync(UNIVERSE_FILE)) {
      fs.writeFileSync(UNIVERSE_FILE, JSON.stringify(fallback, null, 2), 'utf8');
      return fallback;
    }
    const parsed = JSON.parse(fs.readFileSync(UNIVERSE_FILE, 'utf8')) as Partial<UniverseSeed>;
    return {
      messages: parsed.messages ? { ...fallback.messages, ...parsed.messages } : fallback.messages,
      dailySurprises: Array.isArray(parsed.dailySurprises) && parsed.dailySurprises.length > 0
        ? parsed.dailySurprises
        : fallback.dailySurprises,
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : fallback.coupons,
      galaxyStars: Array.isArray(parsed.galaxyStars) ? parsed.galaxyStars : fallback.galaxyStars,
      quizQuestions: Array.isArray(parsed.quizQuestions) ? parsed.quizQuestions : fallback.quizQuestions,
      reasons365: Array.isArray(parsed.reasons365) && parsed.reasons365.length > 0
        ? parsed.reasons365
        : fallback.reasons365,
      futureLetter: parsed.futureLetter ? { ...fallback.futureLetter, ...parsed.futureLetter } : fallback.futureLetter,
      duaSection: parsed.duaSection ? { ...fallback.duaSection, ...parsed.duaSection } : fallback.duaSection,
      photoBoothConfig: parsed.photoBoothConfig
        ? { ...fallback.photoBoothConfig, ...parsed.photoBoothConfig }
        : fallback.photoBoothConfig,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : fallback.updatedAt,
    };
  } catch {
    return fallback;
  }
}

function writeUniverse(data: UniverseSeed): void {
  const tempFile = `${UNIVERSE_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, UNIVERSE_FILE);
}

interface WishRecord {
  id: string;
  text: string;
  createdAt: string;
  starTone: 'lavender' | 'blush' | 'ivory';
}

function readWishes(): WishRecord[] {
  try {
    if (!fs.existsSync(WISHES_FILE)) {
      return [];
    }
    const parsed = JSON.parse(fs.readFileSync(WISHES_FILE, 'utf8'));
    return Array.isArray(parsed) ? (parsed as WishRecord[]) : [];
  } catch {
    return [];
  }
}

function writeWishes(wishes: WishRecord[]): void {
  const tempFile = `${WISHES_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(wishes, null, 2), 'utf8');
  fs.renameSync(tempFile, WISHES_FILE);
}

interface ReasonsProgressRecord {
  revealedIds: string[];
  lastRevealedId: string | null;
  updatedAt: string;
}

function readReasonsProgress(): ReasonsProgressRecord {
  try {
    if (!fs.existsSync(REASONS_PROGRESS_FILE)) {
      return { revealedIds: [], lastRevealedId: null, updatedAt: new Date().toISOString() };
    }
    const parsed = JSON.parse(fs.readFileSync(REASONS_PROGRESS_FILE, 'utf8')) as Partial<ReasonsProgressRecord>;
    return {
      revealedIds: Array.isArray(parsed.revealedIds)
        ? parsed.revealedIds.filter((id): id is string => typeof id === 'string')
        : [],
      lastRevealedId: typeof parsed.lastRevealedId === 'string' ? parsed.lastRevealedId : null,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return { revealedIds: [], lastRevealedId: null, updatedAt: new Date().toISOString() };
  }
}

function writeReasonsProgress(progress: ReasonsProgressRecord): void {
  const tempFile = `${REASONS_PROGRESS_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(progress, null, 2), 'utf8');
  fs.renameSync(tempFile, REASONS_PROGRESS_FILE);
}

interface SecretSpacePhotoRecord {
  id: string;
  url: string;
  caption: string;
  createdAt: string;
  author: 'zarnish' | 'owner';
  readByOwner: boolean;
}

interface SecretSpaceWishRecord {
  id: string;
  text: string;
  visibility: 'private' | 'shared';
  starTone: 'lavender' | 'blush' | 'ivory';
  createdAt: string;
  readByOwner: boolean;
}

interface SecretSpaceNoteRecord {
  id: string;
  title: string;
  text: string;
  author: 'zarnish' | 'owner';
  createdAt: string;
  readByOwner: boolean;
}

interface SecretSpaceStore {
  photos: SecretSpacePhotoRecord[];
  wishes: SecretSpaceWishRecord[];
  notes: SecretSpaceNoteRecord[];
  updatedAt: string;
}

function readSecretSpace(): SecretSpaceStore {
  const fallback: SecretSpaceStore = {
    photos: [],
    wishes: [],
    notes: [],
    updatedAt: new Date().toISOString(),
  };
  try {
    if (!fs.existsSync(SECRET_SPACE_FILE)) {
      fs.writeFileSync(SECRET_SPACE_FILE, JSON.stringify(fallback, null, 2), 'utf8');
      return fallback;
    }
    const parsed = JSON.parse(fs.readFileSync(SECRET_SPACE_FILE, 'utf8')) as Partial<SecretSpaceStore>;
    return {
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : fallback.updatedAt,
    };
  } catch {
    return fallback;
  }
}

function writeSecretSpace(data: SecretSpaceStore): void {
  const tempFile = `${SECRET_SPACE_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, SECRET_SPACE_FILE);
}

function buildSecretSpaceSnapshot(store: SecretSpaceStore, role: 'zarnish' | 'owner') {
  const visibleWishes =
    role === 'owner'
      ? store.wishes.filter((w) => w.visibility === 'shared')
      : store.wishes;

  const unreadCount =
    store.photos.filter((p) => p.author === 'zarnish' && !p.readByOwner).length +
    store.wishes.filter((w) => w.visibility === 'shared' && !w.readByOwner).length +
    store.notes.filter((n) => n.author === 'zarnish' && !n.readByOwner).length;

  return {
    role,
    photos: store.photos,
    wishes: visibleWishes,
    notes: store.notes,
    unreadCount,
    updatedAt: store.updatedAt,
  };
}

function readAuthRecord(): AuthRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) {
      return null;
    }
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) as Partial<AuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = process.env.ADMIN_GALLERY_PASSWORD?.trim();
  if (envPass) {
    return safeEqualStrings(candidate, envPass);
  }
  const record = readAuthRecord();
  if (!record) {
    return false;
  }
  const derived = hashPasswordScrypt(candidate, record.salt);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, stored);
}

function createRoleToken(role: 'owner' | 'zarnish'): string {
  const payload = Buffer.from(
    JSON.stringify({
      role,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function createAdminToken(): string {
  return createRoleToken('owner');
}

function verifyTokenAndGetRole(token: string | undefined): 'owner' | 'zarnish' | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(payloadB64)
    .digest('base64url');
  if (!safeEqualStrings(sigB64, expectedSig)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    if (typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return null;
    }
    if (parsed.role === 'owner' || parsed.role === 'zarnish') {
      return parsed.role;
    }
    return null;
  } catch {
    return null;
  }
}

function verifyAdminToken(token: string | undefined): boolean {
  return verifyTokenAndGetRole(token) === 'owner';
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim();
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  name: string;
  role: 'owner' | 'zarnish';
}

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedCerts: Record<string, string> = {};
let certsExpireAt = 0;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (now < certsExpireAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const response = await fetch(FIREBASE_CERTS_URL);
  if (!response.ok) {
    throw new Error('Could not fetch Google Firebase public certificates.');
  }
  const cacheHeader = response.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheHeader);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = (await response.json()) as Record<string, string>;
  certsExpireAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

async function verifyFirebaseIdToken(
  token: string | undefined
): Promise<VerifiedFirebaseUser | null> {
  if (!token || !FIREBASE_PROJECT_ID) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  try {
    const header = JSON.parse(
      Buffer.from(headerB64, 'base64url').toString('utf8')
    ) as { alg?: string; kid?: string };
    if (header.alg !== 'RS256' || !header.kid) return null;

    const certs = await getFirebasePublicCerts();
    const certPem = certs[header.kid];
    if (!certPem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const sigBuf = Buffer.from(sigB64, 'base64url');
    if (!verifier.verify(certPem, sigBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      auth_time?: number;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== FIREBASE_PROJECT_ID) return null;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
    if (typeof payload.sub !== 'string' || payload.sub.length === 0 || payload.sub.length > 128) {
      return null;
    }
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return null;
    if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) return null;

    const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    const emailVerified = payload.email_verified === true;
    if (!email || !emailVerified) return null;

    return {
      uid: payload.sub,
      email,
      emailVerified,
      name: typeof payload.name === 'string' ? payload.name.trim() : '',
      role: email === OWNER_EMAIL ? 'owner' : 'zarnish',
    };
  } catch {
    return null;
  }
}

async function requireOwnerAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const fbUser = await verifyFirebaseIdToken(token);
  if (!fbUser) {
    res.status(401).json({ error: 'Valid Firebase authentication is required.' });
    return;
  }
  if (fbUser.role !== 'owner') {
    res.status(403).json({ error: 'Forbidden: Owner role is required.' });
    return;
  }
  next();
}

// Simple in-memory rate limiter for password endpoints
const attemptMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxAttempts: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = attemptMap.get(key);
  if (!entry || now > entry.resetAt) {
    attemptMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxAttempts) {
    return false;
  }
  entry.count += 1;
  return true;
}

function detectImageExtension(buffer: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'png';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'webp';
  }
  return null;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isAllowedImageUrl(url: string): boolean {
  if (url.startsWith('/uploads/')) {
    const filename = url.slice('/uploads/'.length);
    return /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename);
  }
  if (url.startsWith('/src/assets/images/')) {
    const filename = url.slice('/src/assets/images/'.length);
    return /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename);
  }
  return false;
}

function cleanupOrphanUploads(activePhotos: PhotoItem[], extraUrls: string[] = []): void {
  const universeStarUrls = readUniverse()
    .galaxyStars.map((s) => s.photoUrl)
    .filter((u): u is string => typeof u === 'string');

  const secretSpaceUrls = readSecretSpace().photos.map((p) => p.url);

  const allUrls = [
    ...activePhotos.map((p) => p.url),
    ...universeStarUrls,
    ...secretSpaceUrls,
    ...extraUrls,
  ];

  const activeUploadFiles = new Set(
    allUrls
      .filter((u) => u.startsWith('/uploads/'))
      .map((u) => u.slice('/uploads/'.length))
  );

  try {
    const existing = fs.readdirSync(UPLOADS_DIR);
    for (const file of existing) {
      if (!activeUploadFiles.has(file)) {
        const target = path.resolve(UPLOADS_DIR, file);
        if (target.startsWith(UPLOADS_DIR + path.sep)) {
          fs.unlinkSync(target);
        }
      }
    }
  } catch {
    // Non-fatal cleanup error
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 12 * 1024 * 1024, // 12MB per photo
    files: 20,
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = new Set([
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ]);
    if (allowedMimes.has(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, PNG, and WEBP images are supported.'));
    }
  },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Serve persisted uploaded photos safely with path confinement
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const filename = req.params.filename;
    if (!filename || !/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const resolvedPath = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    if (!fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolvedPath);
  });

  // Server-enforced Firebase role verification endpoint
  app.get('/api/auth/me', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const fbUser = await verifyFirebaseIdToken(token);
    if (!fbUser) {
      res.status(401).json({ error: 'Valid verified Firebase sign-in is required.' });
      return;
    }
    res.json({
      uid: fbUser.uid,
      email: fbUser.email,
      name: fbUser.name,
      role: fbUser.role,
    });
  });

  // Public gallery read
  app.get('/api/gallery', (_req: Request, res: Response) => {
    const data = readGallery();
    res.json(data);
  });

  // Server-side password verification for the secret romantic message
  app.post('/api/secret/unlock', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`secret:${clientIp}`, 30, 15 * 60 * 1000)) {
      res.status(429).json({
        unlocked: false,
        error: 'Too many gentle tries! Please wait a little moment and try again.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !safeEqualStrings(password, SECRET_CONFIG.passcode)) {
      res.status(401).json({
        unlocked: false,
        error: "That doesn't match our special date, ma chérie. Try again.",
      });
      return;
    }

    res.json({
      unlocked: true,
      title: 'Entre toi et moi — Our Private Corner',
      salutation: 'Mon amour, Zarnish,',
      paragraphs: [
        'If you unlocked this corner, you are reading the quietest, softest part of our universe — kept gently behind our special date.',
        "You're my calm in a noisy universe, my favourite laugh in every room, and tu es ma personne préférée in ways I still find new words for.",
        'Whether we are counting down to 25 October 2026 or counting every glowing second since, à jamais, toi et moi.',
      ],
      signature: 'Pour toujours, with all my heart 💜',
      promiseDate: '25 October 2026',
      privateNotes: [
        {
          id: 'pn-1',
          title: 'On days when you overthink',
          text: 'Take a soft breath, mon cœur. You are never too much, never a burden, and always deeply loved — even in your quietest moments.',
          tag: 'Douceur',
        },
        {
          id: 'pn-2',
          title: 'When you miss me at night',
          text: 'Look at the moon for five seconds. Chances are I am thinking about your smile right then too, wishing I could wrap you in a real hug.',
          tag: 'Midnight Note',
        },
        {
          id: 'pn-3',
          title: 'Why you feel like home',
          text: 'With you I never have to pretend or rush. You make ordinary days feel magical, simply by being there.',
          tag: 'Love Note',
        },
      ],
      secretSurprises: [
        {
          id: 'ss-1',
          title: 'A Quiet Promise',
          message:
            'No matter how busy life gets, I will always protect time just for us — to laugh, talk about nothing, and keep choosing you.',
        },
        {
          id: 'ss-2',
          title: 'Un mot doux',
          message:
            'You are effortlessly lovely when you are sleepy, when you ramble excitedly, and when you smile at tiny things nobody else notices.',
        },
      ],
      specialPhotos: [
        {
          id: 'sp-1',
          url: '/src/assets/images/memory_wisteria_walk_1797572573645.jpg',
          caption: 'A quiet corner saved for our private keepsake moments.',
          dateLabel: 'Secret Frame',
        },
        {
          id: 'sp-2',
          url: '/src/assets/images/dreamy_envelope_galaxy_seal_1797659896424.jpg',
          caption: 'Sealed softly with lavender wax, pour toi.',
          dateLabel: 'Entre toi et moi',
        },
      ],
    });
  });

  // Functional memory gallery endpoints so Zarnish can upload & manage memories from her phone
  app.post(
    '/api/memories/upload',
    (req: Request, res: Response, next: NextFunction) => {
      const clientIp = req.ip || 'unknown';
      if (!checkRateLimit(`memupload:${clientIp}`, 30, 15 * 60 * 1000)) {
        res.status(429).json({ error: 'Please wait a moment before uploading more photos.' });
        return;
      }
      upload.array('photos', 10)(req, res, (err: unknown) => {
        if (err) {
          const message = err instanceof Error ? err.message : 'Photo upload failed.';
          res.status(400).json({ error: message });
          return;
        }
        next();
      });
    },
    (req: Request, res: Response) => {
      const files = req.files as Express.Multer.File[] | undefined;
      if (!files || files.length === 0) {
        res.status(400).json({ error: 'Please select a photo from your gallery.' });
        return;
      }
      const caption = sanitizeText(req.body?.caption, 180) || 'A sweet memory saved together.';
      const title = sanitizeText(req.body?.title, 80) || 'Sweet Memory';
      const description =
        sanitizeText(req.body?.description, 500) ||
        'Added directly to Our Little Collection of Forever.';
      const dateLabel =
        sanitizeText(req.body?.dateLabel, 40) ||
        new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      const added: PhotoItem[] = [];
      for (const file of files) {
        const ext = detectImageExtension(file.buffer);
        if (!ext) {
          res.status(400).json({
            error: `"${file.originalname}" is not a valid JPG, JPEG, PNG, or WEBP image.`,
          });
          return;
        }
        const safeName = `memory_${crypto.randomUUID().replace(/-/g, '')}.${ext}`;
        const destPath = path.resolve(UPLOADS_DIR, safeName);
        if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(403).json({ error: 'Invalid upload destination.' });
          return;
        }
        fs.writeFileSync(destPath, file.buffer);
        added.push({
          id: `mem-${crypto.randomUUID().slice(0, 10)}`,
          url: `/uploads/${safeName}`,
          title: files.length > 1 ? sanitizeText(file.originalname.replace(/\.[^.]+$/, ''), 80) || title : title,
          caption,
          description,
          dateLabel,
        });
      }

      const current = readGallery();
      const nextGallery: GalleryData = {
        ...current,
        photos: [...added, ...current.photos].slice(0, 120),
        updatedAt: new Date().toISOString(),
      };
      writeGallery(nextGallery);
      res.status(201).json({ added, gallery: nextGallery });
    }
  );

  app.delete('/api/memories/:id', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`memdel:${clientIp}`, 40, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Slow down a moment before removing more memories.' });
      return;
    }
    const id = sanitizeText(req.params.id, 64);
    const current = readGallery();
    const filtered = current.photos.filter((p) => p.id !== id);
    if (filtered.length === current.photos.length) {
      res.status(404).json({ error: 'Memory not found.' });
      return;
    }
    const nextGallery: GalleryData = {
      ...current,
      photos: filtered,
      updatedAt: new Date().toISOString(),
    };
    writeGallery(nextGallery);
    cleanupOrphanUploads(nextGallery.photos);
    res.json({ gallery: nextGallery });
  });

  app.patch('/api/memories/:id', (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    const current = readGallery();
    const idx = current.photos.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Memory not found.' });
      return;
    }
    const target = current.photos[idx];
    const updated: PhotoItem = {
      ...target,
      title: sanitizeText(req.body?.title, 80) || target.title,
      caption: typeof req.body?.caption === 'string' ? sanitizeText(req.body.caption, 180) : target.caption,
      description:
        typeof req.body?.description === 'string'
          ? sanitizeText(req.body.description, 500)
          : target.description,
      dateLabel:
        typeof req.body?.dateLabel === 'string'
          ? sanitizeText(req.body.dateLabel, 40) || undefined
          : target.dateLabel,
    };
    const nextPhotos = [...current.photos];
    nextPhotos[idx] = updated;
    const nextGallery: GalleryData = {
      ...current,
      photos: nextPhotos,
      updatedAt: new Date().toISOString(),
    };
    writeGallery(nextGallery);
    res.json({ photo: updated, gallery: nextGallery });
  });

  // Owner auth is enforced strictly via Firebase Authentication (/api/auth/me)
  app.use('/api/admin', (_req: Request, res: Response) => {
    res.status(410).json({
      error: 'Owner access uses Firebase Authentication with verified Google credentials.',
    });
  });

  // Upload one or more photos (owner only)
  app.post(
    '/api/gallery/upload',
    requireOwnerAuth,
    (req: Request, res: Response, next: NextFunction) => {
      upload.array('photos', 20)(req, res, (err: unknown) => {
        if (err) {
          const message =
            err instanceof Error ? err.message : 'Photo upload failed.';
          res.status(400).json({ error: message });
          return;
        }
        next();
      });
    },
    (req: Request, res: Response) => {
      const files = req.files as Express.Multer.File[] | undefined;
      if (!files || files.length === 0) {
        res.status(400).json({ error: 'Please select at least one photo to upload.' });
        return;
      }

      const uploaded: { url: string; originalName: string }[] = [];
      for (const file of files) {
        const ext = detectImageExtension(file.buffer);
        if (!ext) {
          res.status(400).json({
            error: `"${file.originalname}" is not a valid JPG, JPEG, PNG, or WEBP image.`,
          });
          return;
        }
        const safeName = `memory_${crypto.randomUUID().replace(/-/g, '')}.${ext}`;
        const destPath = path.resolve(UPLOADS_DIR, safeName);
        if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(403).json({ error: 'Invalid upload destination.' });
          return;
        }
        fs.writeFileSync(destPath, file.buffer);
        uploaded.push({
          url: `/uploads/${safeName}`,
          originalName: file.originalname,
        });
      }

      res.status(201).json({ files: uploaded });
    }
  );

  // Save entire gallery configuration + photos (owner only)
  app.put('/api/gallery', requireOwnerAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<GalleryData> | undefined;
    if (!body || !Array.isArray(body.photos)) {
      res.status(400).json({ error: 'Invalid gallery payload.' });
      return;
    }

    const layout: GalleryLayout =
      body.layout === 'grid' ||
      body.layout === 'scrapbook' ||
      body.layout === 'polaroid'
        ? body.layout
        : 'polaroid';

    const columns: GalleryColumns =
      body.columns === 2 || body.columns === 3 || body.columns === 4
        ? body.columns
        : 3;

    const sectionTitle =
      sanitizeText(body.sectionTitle, 100) || DEFAULT_GALLERY.sectionTitle;
    const sectionSubtitle =
      sanitizeText(body.sectionSubtitle, 240) || DEFAULT_GALLERY.sectionSubtitle;

    const sanitizedPhotos: PhotoItem[] = [];
    for (const rawPhoto of body.photos.slice(0, 120)) {
      if (!rawPhoto || typeof rawPhoto !== 'object') continue;
      const url = typeof rawPhoto.url === 'string' ? rawPhoto.url.trim() : '';
      if (!isAllowedImageUrl(url)) {
        res.status(400).json({ error: 'One or more photo paths are invalid.' });
        return;
      }
      sanitizedPhotos.push({
        id:
          sanitizeText(rawPhoto.id, 64) ||
          `photo-${crypto.randomUUID().slice(0, 8)}`,
        url,
        title: sanitizeText(rawPhoto.title, 80) || 'Untitled Memory',
        caption: sanitizeText(rawPhoto.caption, 180),
        description: sanitizeText(rawPhoto.description, 600),
        dateLabel: sanitizeText(rawPhoto.dateLabel, 40) || undefined,
      });
    }

    const nextGallery: GalleryData = {
      layout,
      columns,
      sectionTitle,
      sectionSubtitle,
      photos: sanitizedPhotos,
      updatedAt: new Date().toISOString(),
    };

    writeGallery(nextGallery);
    cleanupOrphanUploads(sanitizedPhotos);
    res.json(nextGallery);
  });

  // Public universe config read (messages, daily surprises, coupons, galaxy, quiz, 365 reasons, future letter, dua, photo booth)
  app.get('/api/universe', (_req: Request, res: Response) => {
    res.json(readUniverse());
  });

  // Owner-only universe config save
  app.put('/api/universe', requireOwnerAuth, (req: Request, res: Response) => {
    const body = req.body as Partial<UniverseSeed> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid universe payload.' });
      return;
    }

    const current = readUniverse();

    const nextMessages = body.messages
      ? {
          welcomeKicker: sanitizeText(body.messages.welcomeKicker, 100) || current.messages.welcomeKicker,
          welcomeHeadline: sanitizeText(body.messages.welcomeHeadline, 120) || current.messages.welcomeHeadline,
          welcomeDescription:
            sanitizeText(body.messages.welcomeDescription, 420) || current.messages.welcomeDescription,
          welcomeQuote: sanitizeText(body.messages.welcomeQuote, 200) || current.messages.welcomeQuote,
          loveLetterTitle:
            sanitizeText(body.messages.loveLetterTitle, 120) || current.messages.loveLetterTitle,
          loveLetterSalutation:
            sanitizeText(body.messages.loveLetterSalutation, 120) || current.messages.loveLetterSalutation,
          loveLetterParagraphs: Array.isArray(body.messages.loveLetterParagraphs)
            ? body.messages.loveLetterParagraphs
                .map((p) => sanitizeText(p, 800))
                .filter(Boolean)
                .slice(0, 10)
            : current.messages.loveLetterParagraphs,
          loveLetterSignature:
            sanitizeText(body.messages.loveLetterSignature, 140) || current.messages.loveLetterSignature,
          hugMessage: sanitizeText(body.messages.hugMessage, 240) || current.messages.hugMessage,
          kissMessage: sanitizeText(body.messages.kissMessage, 140) || current.messages.kissMessage,
          kissTranslation:
            sanitizeText(body.messages.kissTranslation, 140) || current.messages.kissTranslation,
        }
      : current.messages;

    const nextDailySurprises = Array.isArray(body.dailySurprises)
      ? body.dailySurprises
          .slice(0, 100)
          .map((item, idx) => ({
            id: sanitizeText(item?.id, 64) || `ds-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`,
            title: sanitizeText(item?.title, 100) || 'Sweet Note',
            note: sanitizeText(item?.note, 400),
            compliment: sanitizeText(item?.compliment, 300),
            frenchPhrase: sanitizeText(item?.frenchPhrase, 80) || 'Mon amour',
            frenchTranslation: sanitizeText(item?.frenchTranslation, 100) || 'My love',
          }))
          .filter((item) => item.note.length > 0)
      : current.dailySurprises;

    const nextCoupons = Array.isArray(body.coupons)
      ? body.coupons.slice(0, 40).map((c, idx) => ({
          id: sanitizeText(c?.id, 64) || `coupon-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`,
          title: sanitizeText(c?.title, 90) || 'Love Coupon',
          category: sanitizeText(c?.category, 50) || 'Special Promise',
          description: sanitizeText(c?.description, 300),
          promiseDetail: sanitizeText(c?.promiseDetail, 120) || 'Always valid',
          tone:
            c?.tone === 'lavender' || c?.tone === 'blush' || c?.tone === 'ivory'
              ? c.tone
              : ('lavender' as const),
          redeemedAt: typeof c?.redeemedAt === 'string' ? c.redeemedAt : null,
          redeemedNote: sanitizeText(c?.redeemedNote, 200),
        }))
      : current.coupons;

    const nextGalaxyStars = Array.isArray(body.galaxyStars)
      ? (() => {
          const out = [];
          for (const [idx, s] of body.galaxyStars.slice(0, 40).entries()) {
            const rawUrl = typeof s?.photoUrl === 'string' ? s.photoUrl.trim() : '';
            if (rawUrl && !isAllowedImageUrl(rawUrl)) {
              res.status(400).json({ error: 'Invalid photo path in universe star.' });
              return null;
            }
            out.push({
              id: sanitizeText(s?.id, 64) || `star-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`,
              title: sanitizeText(s?.title, 90) || 'Glowing Star',
              category:
                s?.category === 'memory' ||
                s?.category === 'compliment' ||
                s?.category === 'note' ||
                s?.category === 'photo'
                  ? s.category
                  : ('note' as const),
              message: sanitizeText(s?.message, 450),
              frenchPhrase: sanitizeText(s?.frenchPhrase, 80) || undefined,
              frenchTranslation: sanitizeText(s?.frenchTranslation, 100) || undefined,
              photoUrl: rawUrl || undefined,
              constellation: sanitizeText(s?.constellation, 60) || 'Cutu Constellation',
              x: Math.min(92, Math.max(8, Number(s?.x) || 50)),
              y: Math.min(88, Math.max(12, Number(s?.y) || 50)),
              tone:
                s?.tone === 'lavender' || s?.tone === 'blush' || s?.tone === 'ivory'
                  ? s.tone
                  : ('lavender' as const),
            });
          }
          return out;
        })()
      : current.galaxyStars;

    if (nextGalaxyStars === null) return;

    const nextQuizQuestions = Array.isArray(body.quizQuestions)
      ? body.quizQuestions.slice(0, 30).map((q, idx) => {
          const options = Array.isArray(q?.options)
            ? q.options.map((opt) => sanitizeText(opt, 140)).filter(Boolean).slice(0, 6)
            : ['Option A', 'Option B'];
          const safeOptions = options.length >= 2 ? options : ['Yes', 'Always'];
          const rawIdx = Number(q?.correctIndex);
          const correctIndex =
            Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < safeOptions.length ? rawIdx : 0;
          return {
            id: sanitizeText(q?.id, 64) || `quiz-${idx + 1}-${crypto.randomUUID().slice(0, 6)}`,
            question: sanitizeText(q?.question, 220) || 'Sweet question?',
            options: safeOptions,
            correctIndex,
            cuteFeedback: sanitizeText(q?.cuteFeedback, 240) || 'So sweet, My CUTU!',
          };
        })
      : current.quizQuestions;

    const nextReasons365 = Array.isArray(body.reasons365) && body.reasons365.length > 0
      ? body.reasons365.slice(0, 500).map((r, idx) => ({
          id: sanitizeText(r?.id, 64) || `reason-${idx + 1}`,
          number: idx + 1,
          text: sanitizeText(r?.text, 300) || `Reason #${idx + 1} why I adore you, Zarnish.`,
          frenchTag: sanitizeText(r?.frenchTag, 80) || undefined,
        }))
      : current.reasons365;

    const nextFutureLetter = body.futureLetter
      ? {
          title: sanitizeText(body.futureLetter.title, 120) || current.futureLetter.title,
          subtitle: sanitizeText(body.futureLetter.subtitle, 200) || current.futureLetter.subtitle,
          salutation:
            sanitizeText(body.futureLetter.salutation, 120) || current.futureLetter.salutation,
          paragraphs: Array.isArray(body.futureLetter.paragraphs)
            ? body.futureLetter.paragraphs
                .map((p) => sanitizeText(p, 800))
                .filter(Boolean)
                .slice(0, 12)
            : current.futureLetter.paragraphs,
          signature: sanitizeText(body.futureLetter.signature, 160) || current.futureLetter.signature,
          postscript:
            sanitizeText(body.futureLetter.postscript, 200) || current.futureLetter.postscript,
        }
      : current.futureLetter;

    const nextDuaSection = body.duaSection
      ? {
          title: sanitizeText(body.duaSection.title, 120) || current.duaSection.title,
          subtitle: sanitizeText(body.duaSection.subtitle, 220) || current.duaSection.subtitle,
          openingPhrase:
            sanitizeText(body.duaSection.openingPhrase, 180) || current.duaSection.openingPhrase,
          prayers: Array.isArray(body.duaSection.prayers)
            ? body.duaSection.prayers
                .map((p) => sanitizeText(p, 500))
                .filter(Boolean)
                .slice(0, 10)
            : current.duaSection.prayers,
          closingAmeen:
            sanitizeText(body.duaSection.closingAmeen, 160) || current.duaSection.closingAmeen,
        }
      : current.duaSection;

    const nextPhotoBoothConfig = body.photoBoothConfig
      ? {
          title:
            sanitizeText(body.photoBoothConfig.title, 120) || current.photoBoothConfig.title,
          subtitle:
            sanitizeText(body.photoBoothConfig.subtitle, 240) || current.photoBoothConfig.subtitle,
          defaultCaption:
            sanitizeText(body.photoBoothConfig.defaultCaption, 100) ||
            current.photoBoothConfig.defaultCaption,
          stickers: Array.isArray(body.photoBoothConfig.stickers)
            ? body.photoBoothConfig.stickers.slice(0, 20).map((st, idx) => ({
                id: sanitizeText(st?.id, 64) || `stk-${idx + 1}`,
                label: sanitizeText(st?.label, 40) || 'Sticker',
                icon:
                  st?.icon === 'heart' ||
                  st?.icon === 'sparkle' ||
                  st?.icon === 'flower' ||
                  st?.icon === 'crown' ||
                  st?.icon === 'star' ||
                  st?.icon === 'text'
                    ? st.icon
                    : ('heart' as const),
                text: sanitizeText(st?.text, 30) || undefined,
                color: /^#[0-9a-fA-F]{6}$/.test(st?.color || '') ? st.color : '#80669F',
              }))
            : current.photoBoothConfig.stickers,
        }
      : current.photoBoothConfig;

    const updatedUniverse: UniverseSeed = {
      messages: nextMessages,
      dailySurprises: nextDailySurprises,
      coupons: nextCoupons,
      galaxyStars: nextGalaxyStars,
      quizQuestions: nextQuizQuestions,
      reasons365: nextReasons365,
      futureLetter: nextFutureLetter,
      duaSection: nextDuaSection,
      photoBoothConfig: nextPhotoBoothConfig,
      updatedAt: new Date().toISOString(),
    };

    writeUniverse(updatedUniverse);
    cleanupOrphanUploads(readGallery().photos);
    res.json(updatedUniverse);
  });

  // Public coupon redeem (Zarnish can redeem a coupon and leave a note)
  app.post('/api/coupons/:id/redeem', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`coupon:${clientIp}`, 30, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Slow down just a tiny bit, Cutu!' });
      return;
    }
    const id = sanitizeText(req.params.id, 64);
    const note = sanitizeText(req.body?.note, 180);
    const universe = readUniverse();
    const target = universe.coupons.find((c) => c.id === id);
    if (!target) {
      res.status(404).json({ error: 'Coupon not found.' });
      return;
    }
    target.redeemedAt = new Date().toISOString();
    if (note) {
      target.redeemedNote = note;
    }
    universe.updatedAt = new Date().toISOString();
    writeUniverse(universe);
    res.json({ coupon: target, coupons: universe.coupons });
  });

  // Owner-only coupon reset
  app.post('/api/coupons/:id/reset', requireOwnerAuth, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    const universe = readUniverse();
    const target = universe.coupons.find((c) => c.id === id);
    if (!target) {
      res.status(404).json({ error: 'Coupon not found.' });
      return;
    }
    target.redeemedAt = null;
    target.redeemedNote = '';
    universe.updatedAt = new Date().toISOString();
    writeUniverse(universe);
    res.json({ coupon: target, coupons: universe.coupons });
  });

  // Magical Wish Jar endpoints
  app.get('/api/wishes', (_req: Request, res: Response) => {
    res.json({ wishes: readWishes() });
  });

  app.post('/api/wishes', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`wish:${clientIp}`, 40, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'The wish jar needs a moment to catch its breath!' });
      return;
    }
    const text = sanitizeText(req.body?.text, 300);
    if (!text) {
      res.status(400).json({ error: 'Write a gentle wish before placing it in the jar.' });
      return;
    }
    const tones: Array<'lavender' | 'blush' | 'ivory'> = ['lavender', 'blush', 'ivory'];
    const rawTone = req.body?.starTone;
    const starTone =
      rawTone === 'lavender' || rawTone === 'blush' || rawTone === 'ivory'
        ? rawTone
        : tones[Math.floor(Math.random() * tones.length)];
    const wish: WishRecord = {
      id: `wish-${crypto.randomUUID().slice(0, 10)}`,
      text,
      createdAt: new Date().toISOString(),
      starTone,
    };
    const wishes = [wish, ...readWishes()].slice(0, 200);
    writeWishes(wishes);
    res.status(201).json({ wish, wishes });
  });

  app.delete('/api/wishes/:id', (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    const wishes = readWishes().filter((w) => w.id !== id);
    writeWishes(wishes);
    res.json({ wishes });
  });

  // Jar of 365 Reasons progress persistence
  app.get('/api/reasons365/progress', (_req: Request, res: Response) => {
    res.json(readReasonsProgress());
  });

  app.post('/api/reasons365/reveal', (_req: Request, res: Response) => {
    const universe = readUniverse();
    const reasons = universe.reasons365;
    const progress = readReasonsProgress();
    const seenSet = new Set(progress.revealedIds);
    const remaining = reasons.filter((r) => !seenSet.has(r.id));

    if (remaining.length === 0) {
      res.json({ completedAll: true, reason: null, progress });
      return;
    }

    const picked = remaining[Math.floor(Math.random() * remaining.length)];
    const nextProgress: ReasonsProgressRecord = {
      revealedIds: [...progress.revealedIds, picked.id],
      lastRevealedId: picked.id,
      updatedAt: new Date().toISOString(),
    };
    writeReasonsProgress(nextProgress);
    res.json({ completedAll: false, reason: picked, progress: nextProgress });
  });

  app.post('/api/reasons365/reset', (_req: Request, res: Response) => {
    const nextProgress: ReasonsProgressRecord = {
      revealedIds: [],
      lastRevealedId: null,
      updatedAt: new Date().toISOString(),
    };
    writeReasonsProgress(nextProgress);
    res.json(nextProgress);
  });

  // Secret Space routes are powered exclusively by Firebase Auth, Firestore, and Firebase Storage
  app.use('/api/secret-space', (_req: Request, res: Response) => {
    res.status(410).json({
      error: 'Our Secret Little Space uses Firebase Auth, Firestore, and Firebase Storage.',
    });
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
