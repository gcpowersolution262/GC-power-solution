import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import {
  ENQUIRY_STATUSES,
  GENERATOR_CAPACITIES,
  REQUIREMENT_OPTIONS,
} from './src/types/enquiry.ts';
import type {
  AdminNotification,
  EnquiryPayload,
  EnquiryRecord,
  EnquiryStatus,
  RequirementType,
  UploadedPhotoMeta,
} from './src/types/enquiry.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

interface DatabaseSchema {
  counter: number;
  enquiries: EnquiryRecord[];
  notifications: AdminNotification[];
  adminAuth: {
    salt: string;
    hash: string;
    claimedAt: string;
  } | null;
}

const DEFAULT_DB: DatabaseSchema = {
  counter: 0,
  enquiries: [],
  notifications: [],
  adminAuth: null,
};

let dbWriteChain: Promise<void> = Promise.resolve();

async function ensureStorageReady(): Promise<void> {
  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    await fsp.writeFile(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
  }
}

async function readDatabase(): Promise<DatabaseSchema> {
  await ensureStorageReady();
  const raw = await fsp.readFile(DB_FILE, 'utf8');
  try {
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      counter: typeof parsed.counter === 'number' ? parsed.counter : 0,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      adminAuth: parsed.adminAuth ?? null,
    };
  } catch {
    return { ...DEFAULT_DB };
  }
}

async function mutateDatabase<T>(mutator: (db: DatabaseSchema) => Promise<T> | T): Promise<T> {
  let result!: T;
  const next = dbWriteChain.then(async () => {
    const db = await readDatabase();
    result = await mutator(db);
    const tmpFile = `${DB_FILE}.${crypto.randomUUID()}.tmp`;
    await fsp.writeFile(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    await fsp.rename(tmpFile, DB_FILE);
  });
  dbWriteChain = next.catch(() => {});
  await next;
  return result;
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
      jti: crypto.randomUUID(),
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest();
  let actualSig: Buffer;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return false;
  }

  if (expectedSig.length !== actualSig.length) return false;
  if (!crypto.timingSafeEqual(expectedSig, actualSig)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifyAdminToken(match[1])) {
    res.status(401).json({ error: 'Unauthorized. Administrator sign-in required.' });
    return;
  }
  next();
}

function cleanText(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function normalizePhone(val: unknown): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[^\d+]/g, '').slice(0, 16);
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 150;
}

function detectImageMagicBytes(buffer: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function dispatchOptionalWebhook(enquiry: EnquiryRecord): Promise<boolean> {
  const webhookUrl = (process.env.ADMIN_NOTIFICATION_WEBHOOK_URL || '').trim();
  if (!webhookUrl || !isSafeWebhookUrl(webhookUrl)) {
    return false;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'new_enquiry',
        company: 'GC POWER SOLUTION',
        enquiryNumber: enquiry.enquiryNumber,
        requirement: enquiry.requirement,
        capacity: enquiry.capacity,
        customer: enquiry.customer,
        createdAt: enquiry.createdAt,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return true;
  } catch {
    return false;
  }
}

async function startServer(): Promise<void> {
  await ensureStorageReady();

  const app = express();
  app.use(express.json({ limit: '14mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public Enquiry Submission
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<EnquiryPayload>;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }

      const customerRaw = body.customer;
      if (!customerRaw || typeof customerRaw !== 'object') {
        res.status(400).json({ error: 'Customer information is required.' });
        return;
      }

      const customer = {
        companyName: cleanText(customerRaw.companyName, 160),
        contactPerson: cleanText(customerRaw.contactPerson, 120),
        mobileNumber: normalizePhone(customerRaw.mobileNumber),
        whatsappNumber: normalizePhone(customerRaw.whatsappNumber),
        email: cleanText(customerRaw.email, 150),
        address: cleanText(customerRaw.address, 400),
        siteLocation: cleanText(customerRaw.siteLocation, 240),
        city: cleanText(customerRaw.city, 100),
        pinCode: cleanText(customerRaw.pinCode, 12).replace(/\D/g, ''),
      };

      if (!customer.companyName || !customer.contactPerson) {
        res.status(400).json({ error: 'Customer / Company Name and Contact Person Name are required.' });
        return;
      }
      if (!isValidPhone(customer.mobileNumber)) {
        res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
        return;
      }
      if (!isValidPhone(customer.whatsappNumber)) {
        res.status(400).json({ error: 'Please enter a valid 10-digit WhatsApp number.' });
        return;
      }
      if (!isValidEmail(customer.email)) {
        res.status(400).json({ error: 'Please enter a valid Email ID.' });
        return;
      }
      if (!customer.address || !customer.siteLocation || !customer.city || !/^\d{6}$/.test(customer.pinCode)) {
        res.status(400).json({ error: 'Complete address, site location, city, and 6-digit PIN code are required.' });
        return;
      }

      if (
        typeof body.requirement !== 'string' ||
        !(REQUIREMENT_OPTIONS as readonly string[]).includes(body.requirement)
      ) {
        res.status(400).json({ error: 'Please select a valid service requirement.' });
        return;
      }
      const requirement = body.requirement as RequirementType;

      if (
        typeof body.capacity !== 'string' ||
        !(GENERATOR_CAPACITIES as readonly string[]).includes(body.capacity)
      ) {
        res.status(400).json({ error: 'Please select a valid generator capacity.' });
        return;
      }
      const capacity = body.capacity;
      const customCapacity = capacity === 'Other' ? cleanText(body.customCapacity, 60) : undefined;

      // Validate and persist optional uploaded generator photos
      const savedPhotos: UploadedPhotoMeta[] = [];
      if (Array.isArray(body.photoUploads)) {
        const uploads = body.photoUploads.slice(0, 4);
        for (const upload of uploads) {
          if (!upload || typeof upload.dataUrl !== 'string') continue;
          const match = upload.dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
          if (!match) {
            res.status(400).json({ error: 'Only JPG, PNG, and WebP generator photos are permitted.' });
            return;
          }
          const mimeType = match[1];
          const buffer = Buffer.from(match[2], 'base64');
          if (buffer.length > 2 * 1024 * 1024) {
            res.status(400).json({ error: 'Each generator photo must be 2 MB or smaller.' });
            return;
          }
          const detectedExt = detectImageMagicBytes(buffer);
          if (!detectedExt) {
            res.status(400).json({ error: 'Uploaded file content does not match a valid image.' });
            return;
          }
          const id = crypto.randomUUID();
          const safeFilename = `${id}.${detectedExt}`;
          const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
          if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
            res.status(400).json({ error: 'Invalid upload destination.' });
            return;
          }
          await fsp.writeFile(targetPath, buffer);
          savedPhotos.push({
            id,
            filename: safeFilename,
            originalName: cleanText(upload.name, 120) || safeFilename,
            mimeType,
            size: buffer.length,
          });
        }
      }

      const now = new Date().toISOString();

      const record = await mutateDatabase((db) => {
        db.counter += 1;
        const year = new Date().getFullYear();
        const enquiryNumber = `GCPS-${year}-${String(db.counter).padStart(4, '0')}`;
        const id = crypto.randomUUID();

        const newRecord: EnquiryRecord = {
          id,
          enquiryNumber,
          createdAt: now,
          updatedAt: now,
          status: 'New',
          adminNotes: '',
          customer,
          requirement,
          capacity,
          ...(customCapacity ? { customCapacity } : {}),
        };

        if (requirement === 'Diesel Generator Rental' && body.rentalDetails) {
          const r = body.rentalDetails;
          newRecord.rentalDetails = {
            requiredCapacity: cleanText(r.requiredCapacity, 60) || capacity,
            startDate: cleanText(r.startDate, 30),
            duration: (['Daily', 'Weekly', 'Monthly', 'Yearly'].includes(r.duration)
              ? r.duration
              : 'Monthly') as 'Daily' | 'Weekly' | 'Monthly' | 'Yearly',
            operatingHoursPerDay: cleanText(r.operatingHoursPerDay, 40),
            enclosureType:
              r.enclosureType === 'Open Generator' ? 'Open Generator' : 'Silent Generator',
            operatorOption:
              r.operatorOption === 'Without Operator' ? 'Without Operator' : 'With Operator',
            fuelOption: r.fuelOption === 'Fuel Included' ? 'Fuel Included' : 'Fuel Excluded',
            installationRequired: r.installationRequired === 'No' ? 'No' : 'Yes',
            transportationRequired: r.transportationRequired === 'No' ? 'No' : 'Yes',
            siteLocation: cleanText(r.siteLocation, 240) || customer.siteLocation,
            additionalRequirements: cleanText(r.additionalRequirements, 1200),
          };
        }

        if (
          (requirement === 'Diesel Generator Service & Repair' ||
            requirement === 'Emergency Breakdown Service') &&
          body.serviceDetails
        ) {
          const s = body.serviceDetails;
          newRecord.serviceDetails = {
            generatorCapacity: cleanText(s.generatorCapacity, 60) || capacity,
            generatorMake: cleanText(s.generatorMake, 80) || 'Kirloskar',
            generatorModel: cleanText(s.generatorModel, 100),
            serialNumber: cleanText(s.serialNumber, 100),
            runningHours: cleanText(s.runningHours, 40),
            serviceType: cleanText(s.serviceType, 120) || 'Breakdown & Fault Diagnosis',
            problemDescription: cleanText(s.problemDescription, 1500),
            problems: {
              engineProblem: Boolean(s.problems?.engineProblem),
              alternatorProblem: Boolean(s.problems?.alternatorProblem),
              batteryProblem: Boolean(s.problems?.batteryProblem),
              controlPanelProblem: Boolean(s.problems?.controlPanelProblem),
              fuelSystemProblem: Boolean(s.problems?.fuelSystemProblem),
              coolingSystemProblem: Boolean(s.problems?.coolingSystemProblem),
            },
            urgency:
              s.urgency === 'Emergency Service' || requirement === 'Emergency Breakdown Service'
                ? 'Emergency Service'
                : 'Normal Service',
            preferredServiceDate: cleanText(s.preferredServiceDate, 30),
            photos: savedPhotos,
          };
        }

        if (requirement === 'Annual Maintenance Contract (AMC)' && body.amcDetails) {
          const a = body.amcDetails;
          newRecord.amcDetails = {
            generatorCapacity: cleanText(a.generatorCapacity, 60) || capacity,
            numberOfSets: cleanText(a.numberOfSets, 20) || '1',
            generatorMake: cleanText(a.generatorMake, 80) || 'Kirloskar',
            siteLocation: cleanText(a.siteLocation, 240) || customer.siteLocation,
            amcDuration: (['1 Year', '2 Years', '3 Years', 'Custom'].includes(a.amcDuration)
              ? a.amcDuration
              : '1 Year') as '1 Year' | '2 Years' | '3 Years' | 'Custom',
            serviceFrequency: (['Monthly', 'Bi-Monthly', 'Quarterly', 'Half-Yearly'].includes(
              a.serviceFrequency
            )
              ? a.serviceFrequency
              : 'Monthly') as 'Monthly' | 'Bi-Monthly' | 'Quarterly' | 'Half-Yearly',
            currentCondition: ([
              'Excellent / Running',
              'Good / Minor Wear',
              'Needs Repair First',
              'Breakdown / Non-Operational',
            ].includes(a.currentCondition)
              ? a.currentCondition
              : 'Excellent / Running') as
              | 'Excellent / Running'
              | 'Good / Minor Wear'
              | 'Needs Repair First'
              | 'Breakdown / Non-Operational',
            additionalRequirements: cleanText(a.additionalRequirements, 1200),
          };
        }

        if (
          ![
            'Diesel Generator Rental',
            'Diesel Generator Service & Repair',
            'Emergency Breakdown Service',
            'Annual Maintenance Contract (AMC)',
          ].includes(requirement) &&
          body.generalDetails
        ) {
          newRecord.generalDetails = {
            preferredDate: cleanText(body.generalDetails.preferredDate, 30),
            siteLocation: cleanText(body.generalDetails.siteLocation, 240) || customer.siteLocation,
            additionalRequirements: cleanText(body.generalDetails.additionalRequirements, 1200),
          };
        }

        db.enquiries.unshift(newRecord);

        const notification: AdminNotification = {
          id: crypto.randomUUID(),
          enquiryId: newRecord.id,
          enquiryNumber: newRecord.enquiryNumber,
          customerName: customer.contactPerson,
          companyName: customer.companyName,
          requirement: newRecord.requirement,
          capacity: customCapacity ? `${capacity} (${customCapacity})` : capacity,
          mobileNumber: customer.mobileNumber,
          createdAt: now,
          read: false,
          message: `New ${requirement} enquiry (${customCapacity || capacity}) from ${customer.companyName} (${customer.contactPerson}, ${customer.mobileNumber})`,
        };
        db.notifications.unshift(notification);

        return newRecord;
      });

      const webhookDelivered = await dispatchOptionalWebhook(record);

      res.status(201).json({
        success: true,
        enquiry: record,
        notificationSent: true,
        webhookDelivered,
      });
    } catch (error) {
      console.error('Enquiry creation error:', error);
      res.status(500).json({ error: 'Unable to save enquiry right now. Please try again.' });
    }
  });

  // Admin Auth Status
  app.get('/api/admin/auth-status', async (_req: Request, res: Response) => {
    const db = await readDatabase();
    res.json({
      configuredViaEnv: Boolean(getEnvPasscode()),
      claimed: Boolean(db.adminAuth),
    });
  });

  // First-Run Admin Claim (only when ADMIN_PASSCODE env is unset and no hash exists yet)
  app.post('/api/admin/claim', async (req: Request, res: Response) => {
    try {
      const envPasscode = getEnvPasscode();
      if (envPasscode) {
        res.status(403).json({
          error: 'Administrator passcode is managed by server environment configuration.',
        });
        return;
      }
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
        return;
      }

      const claimed = await mutateDatabase((db) => {
        if (db.adminAuth) {
          return false;
        }
        const salt = crypto.randomBytes(16).toString('hex');
        const hash = crypto.scryptSync(password, salt, 64).toString('hex');
        db.adminAuth = {
          salt,
          hash,
          claimedAt: new Date().toISOString(),
        };
        return true;
      });

      if (!claimed) {
        res.status(409).json({ error: 'Administrator password has already been claimed.' });
        return;
      }

      const token = createAdminToken();
      res.status(201).json({ token });
    } catch (error) {
      console.error('Admin claim error:', error);
      res.status(500).json({ error: 'Failed to set up administrator password.' });
    }
  });

  // Admin Login
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    try {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!password) {
        res.status(400).json({ error: 'Password is required.' });
        return;
      }

      const envPasscode = getEnvPasscode();
      if (envPasscode) {
        if (!timingSafeCompareStrings(password, envPasscode)) {
          res.status(401).json({ error: 'Invalid administrator passcode.' });
          return;
        }
        res.json({ token: createAdminToken() });
        return;
      }

      const db = await readDatabase();
      if (!db.adminAuth) {
        res.status(409).json({ error: 'Administrator password has not been claimed yet.' });
        return;
      }

      const derived = crypto.scryptSync(password, db.adminAuth.salt, 64);
      const expected = Buffer.from(db.adminAuth.hash, 'hex');
      if (derived.length !== expected.length || !crypto.timingSafeEqual(derived, expected)) {
        res.status(401).json({ error: 'Invalid administrator password.' });
        return;
      }

      res.json({ token: createAdminToken() });
    } catch (error) {
      console.error('Admin login error:', error);
      res.status(500).json({ error: 'Authentication failed.' });
    }
  });

  // Protected Admin Routes
  app.get('/api/admin/enquiries', requireAdmin, async (_req: Request, res: Response) => {
    const db = await readDatabase();
    res.json({
      enquiries: db.enquiries,
      notifications: db.notifications,
      unreadCount: db.notifications.filter((n) => !n.read).length,
    });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const statusInput = req.body?.status;
    const notesInput = req.body?.adminNotes;

    if (
      statusInput !== undefined &&
      (typeof statusInput !== 'string' || !(ENQUIRY_STATUSES as readonly string[]).includes(statusInput))
    ) {
      res.status(400).json({ error: 'Invalid enquiry status.' });
      return;
    }

    const updated = await mutateDatabase((db) => {
      const target = db.enquiries.find((e) => e.id === id);
      if (!target) return null;
      if (statusInput !== undefined) {
        target.status = statusInput as EnquiryStatus;
      }
      if (typeof notesInput === 'string') {
        target.adminNotes = notesInput.trim().slice(0, 2000);
      }
      target.updatedAt = new Date().toISOString();
      return target;
    });

    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    res.json({ enquiry: updated });
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const removed = await mutateDatabase((db) => {
      const idx = db.enquiries.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      const [item] = db.enquiries.splice(idx, 1);
      db.notifications = db.notifications.filter((n) => n.enquiryId !== id);
      return item;
    });

    if (!removed) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    if (removed.serviceDetails?.photos) {
      for (const photo of removed.serviceDetails.photos) {
        if (/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(photo.filename)) {
          const filePath = path.resolve(UPLOADS_DIR, photo.filename);
          if (filePath.startsWith(UPLOADS_DIR + path.sep)) {
            await fsp.unlink(filePath).catch(() => {});
          }
        }
      }
    }

    res.json({ success: true });
  });

  app.patch('/api/admin/notifications/read-all', requireAdmin, async (_req: Request, res: Response) => {
    await mutateDatabase((db) => {
      for (const n of db.notifications) {
        n.read = true;
      }
    });
    res.json({ success: true });
  });

  app.get('/api/admin/uploads/:filename', requireAdmin, async (req: Request, res: Response) => {
    const filename = req.params.filename;
    if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'Photo not found.' });
      return;
    }
    res.sendFile(targetPath);
  });

  // Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.use('*', async (req: Request, res: Response, next: NextFunction) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      try {
        const htmlPath = path.resolve(__dirname, 'index.html');
        let template = await fsp.readFile(htmlPath, 'utf8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GC POWER SOLUTION server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
