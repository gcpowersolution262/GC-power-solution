import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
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
  StaffAccount,
  StaffRole,
  UploadedPhotoMeta,
} from './src/types/enquiry.ts';
import { buildRobotsTxt, buildSitemapXml, injectSeoIntoHtml } from './src/utils/seo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

interface StoredStaffUser {
  id: string;
  username: string;
  fullName: string;
  role: StaffRole;
  passwordSalt: string;
  passwordHash: string;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

interface DatabaseSchema {
  counter: number;
  enquiries: EnquiryRecord[];
  notifications: AdminNotification[];
  staffUsers: StoredStaffUser[];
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
  staffUsers: [],
  adminAuth: null,
};

interface AuthenticatedRequest extends Request {
  staffUser?: StaffAccount;
}

interface SupabaseStaffRow {
  id: string;
  username: string;
  full_name: string;
  role: StaffRole;
  password_salt: string;
  password_hash: string;
  active: boolean;
  created_at: string;
  last_login_at: string | null;
}

interface SupabaseEnquiryRow {
  id: string;
  enquiry_number: string;
  created_at: string;
  updated_at: string;
  status: EnquiryStatus;
  admin_notes: string;
  customer: EnquiryRecord['customer'];
  requirement: RequirementType;
  capacity: string;
  custom_capacity: string | null;
  rental_details: EnquiryRecord['rentalDetails'] | null;
  service_details: EnquiryRecord['serviceDetails'] | null;
  amc_details: EnquiryRecord['amcDetails'] | null;
  general_details: EnquiryRecord['generalDetails'] | null;
}

interface SupabaseNotificationRow {
  id: string;
  enquiry_id: string;
  enquiry_number: string;
  customer_name: string;
  company_name: string;
  requirement: RequirementType;
  capacity: string;
  mobile_number: string;
  created_at: string;
  read: boolean;
  message: string;
}

function resolveSupabaseUrl(): string {
  const projectIdRaw = (process.env.SUPABASE_PROJECT_ID || '').trim();
  const explicitUrlRaw = (process.env.SUPABASE_URL || '').trim();

  if (explicitUrlRaw) {
    if (/^https?:\/\//i.test(explicitUrlRaw)) {
      return explicitUrlRaw.replace(/\/+$/, '');
    }
    if (/^[a-z0-9-]+$/i.test(explicitUrlRaw)) {
      return `https://${explicitUrlRaw}.supabase.co`;
    }
    return `https://${explicitUrlRaw.replace(/^\/+/, '')}`;
  }

  if (projectIdRaw) {
    if (/^https?:\/\//i.test(projectIdRaw)) {
      return projectIdRaw.replace(/\/+$/, '');
    }
    const cleanId = projectIdRaw.replace(/\.supabase\.co.*$/i, '').replace(/[^a-z0-9-]/gi, '');
    if (cleanId) {
      return `https://${cleanId}.supabase.co`;
    }
  }

  return '';
}

function getSupabaseClient(): SupabaseClient | null {
  const supabaseUrl = resolveSupabaseUrl();
  const secretKey = (process.env.SUPABASE_SECRET_KEY || '').trim();

  if (!supabaseUrl || !secretKey) {
    return null;
  }

  try {
    const parsed = new URL(supabaseUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return createClient(parsed.origin, secretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  } catch (err) {
    console.error('Invalid Supabase configuration, falling back to local storage:', err);
    return null;
  }
}

function mapSupabaseEnquiryRow(row: SupabaseEnquiryRow): EnquiryRecord {
  return {
    id: row.id,
    enquiryNumber: row.enquiry_number,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    status: row.status,
    adminNotes: row.admin_notes || '',
    customer: row.customer,
    requirement: row.requirement,
    capacity: row.capacity,
    ...(row.custom_capacity ? { customCapacity: row.custom_capacity } : {}),
    ...(row.rental_details ? { rentalDetails: row.rental_details } : {}),
    ...(row.service_details ? { serviceDetails: row.service_details } : {}),
    ...(row.amc_details ? { amcDetails: row.amc_details } : {}),
    ...(row.general_details ? { generalDetails: row.general_details } : {}),
  };
}

function mapSupabaseNotificationRow(row: SupabaseNotificationRow): AdminNotification {
  return {
    id: row.id,
    enquiryId: row.enquiry_id,
    enquiryNumber: row.enquiry_number,
    customerName: row.customer_name,
    companyName: row.company_name,
    requirement: row.requirement,
    capacity: row.capacity,
    mobileNumber: row.mobile_number,
    createdAt: row.created_at,
    read: Boolean(row.read),
    message: row.message,
  };
}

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
      staffUsers: Array.isArray(parsed.staffUsers) ? parsed.staffUsers : [],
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

function mapSupabaseStaffRow(row: SupabaseStaffRow): StoredStaffUser {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    role: row.role === 'admin' ? 'admin' : 'staff',
    passwordSalt: row.password_salt,
    passwordHash: row.password_hash,
    active: Boolean(row.active),
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

function toPublicStaffAccount(user: StoredStaffUser): StaffAccount {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    active: user.active,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function isMissingStaffTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    Boolean(err.message && err.message.toLowerCase().includes('staff_users'))
  );
}

function normalizeUsername(val: unknown): string {
  if (typeof val !== 'string') return '';
  return val.trim().toLowerCase();
}

function isValidUsername(username: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{2,31}$/.test(username);
}

function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPasswordHash(password: string, salt: string, hashHex: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

async function listStoredStaffUsers(): Promise<{ users: StoredStaffUser[]; source: 'supabase' | 'local' }> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('staff_users')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) {
      return {
        users: (data as SupabaseStaffRow[]).map(mapSupabaseStaffRow),
        source: 'supabase',
      };
    }
    if (!isMissingStaffTableError(error)) {
      console.error('Supabase staff fetch error:', error);
    }
  }
  const db = await readDatabase();
  return { users: db.staffUsers, source: 'local' };
}

async function findStoredStaffByUsername(username: string): Promise<StoredStaffUser | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('staff_users')
      .select('*')
      .eq('username', username)
      .maybeSingle();
    if (!error) {
      return data ? mapSupabaseStaffRow(data as SupabaseStaffRow) : null;
    }
    if (!isMissingStaffTableError(error)) {
      console.error('Supabase staff lookup error:', error);
      return null;
    }
  }
  const db = await readDatabase();
  return db.staffUsers.find((u) => u.username === username) || null;
}

async function findStoredStaffById(id: string): Promise<StoredStaffUser | null> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('staff_users')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (!error) {
      return data ? mapSupabaseStaffRow(data as SupabaseStaffRow) : null;
    }
    if (!isMissingStaffTableError(error)) {
      console.error('Supabase staff id lookup error:', error);
      return null;
    }
  }
  const db = await readDatabase();
  return db.staffUsers.find((u) => u.id === id) || null;
}

function createStaffToken(user: StoredStaffUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      username: user.username,
      role: user.role,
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

function decodeStaffToken(token: string): { sub: string; username: string; role: StaffRole } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest();
  let actualSig: Buffer;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }

  if (expectedSig.length !== actualSig.length) return null;
  if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      sub?: string;
      username?: string;
      role?: string;
      exp?: number;
    };
    if (
      typeof decoded.sub === 'string' &&
      typeof decoded.username === 'string' &&
      (decoded.role === 'admin' || decoded.role === 'staff') &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    ) {
      return { sub: decoded.sub, username: decoded.username, role: decoded.role };
    }
    return null;
  } catch {
    return null;
  }
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const username = normalizeUsername(process.env.ADMIN_USERNAME);
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (!username || !password) return null;
  return { username, password };
}

function timingSafeCompareText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const claims = match ? decodeStaffToken(match[1]) : null;
  if (!claims) {
    res.status(401).json({ error: 'Unauthorized. Staff sign-in required.' });
    return;
  }

  const envAdmin = getEnvAdminCredentials();
  if (claims.sub === 'env-admin') {
    if (envAdmin && timingSafeCompareText(claims.username, envAdmin.username)) {
      req.staffUser = {
        id: 'env-admin',
        username: envAdmin.username,
        fullName: 'Primary Administrator',
        role: 'admin',
        active: true,
        createdAt: new Date(0).toISOString(),
        lastLoginAt: null,
      };
      next();
      return;
    }
    res.status(401).json({ error: 'Administrator session is no longer valid. Please sign in again.' });
    return;
  }

  findStoredStaffById(claims.sub)
    .then((staff) => {
      if (!staff || !staff.active) {
        res.status(401).json({ error: 'Account inactive or session invalid. Please sign in again.' });
        return;
      }
      req.staffUser = toPublicStaffAccount(staff);
      next();
    })
    .catch((err) => {
      console.error('Auth verification error:', err);
      res.status(500).json({ error: 'Unable to verify staff session.' });
    });
}

function requireAdminRole(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (req.staffUser?.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges are required for this action.' });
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

async function nextSupabaseEnquiryNumber(supabase: SupabaseClient, offset = 0): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `GCPS-${year}-`;
  const { data } = await supabase
    .from('enquiries')
    .select('enquiry_number')
    .like('enquiry_number', `${prefix}%`)
    .order('enquiry_number', { ascending: false })
    .limit(1);

  let maxNum = 0;
  if (data && data.length > 0 && typeof data[0].enquiry_number === 'string') {
    const suffix = data[0].enquiry_number.slice(prefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (!Number.isNaN(parsed)) {
      maxNum = parsed;
    }
  }
  return `${prefix}${String(maxNum + 1 + offset).padStart(4, '0')}`;
}

function buildEnquiryObject(
  body: Partial<EnquiryPayload>,
  customer: EnquiryRecord['customer'],
  requirement: RequirementType,
  capacity: string,
  customCapacity: string | undefined,
  savedPhotos: UploadedPhotoMeta[],
  id: string,
  enquiryNumber: string,
  now: string
): EnquiryRecord {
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

  return newRecord;
}

async function startServer(): Promise<void> {
  await ensureStorageReady();

  const app = express();
  app.use(express.json({ limit: '14mb' }));

  app.get('/robots.txt', (_req: Request, res: Response) => {
    res
      .status(200)
      .set({
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      })
      .send(buildRobotsTxt());
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    res
      .status(200)
      .set({
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      })
      .send(buildSitemapXml());
  });

  app.get('/api/health', async (_req: Request, res: Response) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      res.json({ ok: true, storage: 'local', tablesReady: true });
      return;
    }

    const [enqCheck, notifCheck] = await Promise.all([
      supabase.from('enquiries').select('id', { count: 'exact', head: true }),
      supabase.from('admin_notifications').select('id', { count: 'exact', head: true }),
    ]);

    const tablesReady = !enqCheck.error && !notifCheck.error;
    res.json({
      ok: true,
      storage: 'supabase',
      tablesReady,
      ...(enqCheck.error ? { enquiriesError: enqCheck.error.message } : {}),
      ...(notifCheck.error ? { notificationsError: notifCheck.error.message } : {}),
    });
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
      const supabase = getSupabaseClient();
      let record: EnquiryRecord;

      if (supabase) {
        const id = crypto.randomUUID();
        let insertedRow: SupabaseEnquiryRow | null = null;

        for (let attempt = 0; attempt < 3; attempt++) {
          const enquiryNumber = await nextSupabaseEnquiryNumber(supabase, attempt);
          const candidate = buildEnquiryObject(
            body,
            customer,
            requirement,
            capacity,
            customCapacity,
            savedPhotos,
            id,
            enquiryNumber,
            now
          );

          const { data, error } = await supabase
            .from('enquiries')
            .insert({
              id: candidate.id,
              enquiry_number: candidate.enquiryNumber,
              created_at: candidate.createdAt,
              updated_at: candidate.updatedAt,
              status: candidate.status,
              admin_notes: candidate.adminNotes,
              customer: candidate.customer,
              requirement: candidate.requirement,
              capacity: candidate.capacity,
              custom_capacity: candidate.customCapacity ?? null,
              rental_details: candidate.rentalDetails ?? null,
              service_details: candidate.serviceDetails ?? null,
              amc_details: candidate.amcDetails ?? null,
              general_details: candidate.generalDetails ?? null,
            })
            .select()
            .single();

          if (!error && data) {
            insertedRow = data as SupabaseEnquiryRow;
            break;
          }
          if (error?.code === '23505') {
            continue;
          }
          console.error('Supabase insert error:', error);
          res.status(500).json({
            error:
              'Unable to store enquiry in Supabase. Verify supabase/schema.sql has been executed in your Supabase project.',
          });
          return;
        }

        if (!insertedRow) {
          res.status(500).json({ error: 'Unable to generate a unique enquiry number.' });
          return;
        }

        record = mapSupabaseEnquiryRow(insertedRow);

        const notificationPayload = {
          id: crypto.randomUUID(),
          enquiry_id: record.id,
          enquiry_number: record.enquiryNumber,
          customer_name: customer.contactPerson,
          company_name: customer.companyName,
          requirement: record.requirement,
          capacity: customCapacity ? `${capacity} (${customCapacity})` : capacity,
          mobile_number: customer.mobileNumber,
          created_at: now,
          read: false,
          message: `New ${requirement} enquiry (${customCapacity || capacity}) from ${customer.companyName} (${customer.contactPerson}, ${customer.mobileNumber})`,
        };

        const { error: notifErr } = await supabase
          .from('admin_notifications')
          .insert(notificationPayload);
        if (notifErr) {
          console.error('Supabase notification insert error:', notifErr);
        }
      } else {
        record = await mutateDatabase((db) => {
          db.counter += 1;
          const year = new Date().getFullYear();
          const enquiryNumber = `GCPS-${year}-${String(db.counter).padStart(4, '0')}`;
          const id = crypto.randomUUID();
          const newRecord = buildEnquiryObject(
            body,
            customer,
            requirement,
            capacity,
            customCapacity,
            savedPhotos,
            id,
            enquiryNumber,
            now
          );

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
      }

      res.status(201).json({
        success: true,
        enquiry: record,
        notificationSent: true,
      });
    } catch (error) {
      console.error('Enquiry creation error:', error);
      res.status(500).json({ error: 'Unable to save enquiry right now. Please try again.' });
    }
  });

  // Staff Auth Status
  app.get('/api/admin/auth-status', async (_req: Request, res: Response) => {
    try {
      const envAdmin = getEnvAdminCredentials();
      const { users, source } = await listStoredStaffUsers();
      res.json({
        hasStaffAccounts: Boolean(envAdmin) || users.length > 0,
        envAdminConfigured: Boolean(envAdmin),
        staffStorage: source,
      });
    } catch (error) {
      console.error('Auth status error:', error);
      res.status(500).json({ error: 'Unable to verify staff authentication status.' });
    }
  });

  // First-Run Primary Staff Admin Setup (only when no env admin and zero staff accounts exist)
  app.post('/api/admin/claim', async (req: Request, res: Response) => {
    try {
      if (getEnvAdminCredentials()) {
        res.status(403).json({
          error: 'Primary administrator credentials are configured via server environment secrets.',
        });
        return;
      }

      const username = normalizeUsername(req.body?.username);
      const fullName = cleanText(req.body?.fullName, 80);
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!isValidUsername(username)) {
        res.status(400).json({
          error: 'Username must be 3-32 characters (letters, numbers, dot, underscore, or hyphen).',
        });
        return;
      }
      if (fullName.length < 2) {
        res.status(400).json({ error: 'Full name is required (minimum 2 characters).' });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
        return;
      }

      const { salt, hash } = hashPassword(password);
      const now = new Date().toISOString();
      const newUser: StoredStaffUser = {
        id: crypto.randomUUID(),
        username,
        fullName,
        role: 'admin',
        passwordSalt: salt,
        passwordHash: hash,
        active: true,
        createdAt: now,
        lastLoginAt: now,
      };

      const supabase = getSupabaseClient();
      let handledInSupabase = false;

      if (supabase) {
        const { count, error: countErr } = await supabase
          .from('staff_users')
          .select('id', { count: 'exact', head: true });

        if (!countErr) {
          handledInSupabase = true;
          if ((count || 0) > 0) {
            res.status(409).json({ error: 'Staff admin account has already been set up.' });
            return;
          }

          const { error: insertErr } = await supabase.from('staff_users').insert({
            id: newUser.id,
            username: newUser.username,
            full_name: newUser.fullName,
            role: newUser.role,
            password_salt: newUser.passwordSalt,
            password_hash: newUser.passwordHash,
            active: newUser.active,
            created_at: newUser.createdAt,
            last_login_at: newUser.lastLoginAt,
          });

          if (insertErr) {
            if (insertErr.code === '23505') {
              res.status(409).json({ error: 'Username already exists.' });
              return;
            }
            console.error('Supabase claim insert error:', insertErr);
            res.status(500).json({ error: 'Failed to create staff admin account in Supabase.' });
            return;
          }
        } else if (!isMissingStaffTableError(countErr)) {
          console.error('Supabase staff count error:', countErr);
          res.status(500).json({ error: 'Failed to verify staff account status.' });
          return;
        }
      }

      if (!handledInSupabase) {
        const created = await mutateDatabase((db) => {
          if (db.staffUsers.length > 0) {
            return false;
          }
          db.staffUsers.push(newUser);
          return true;
        });

        if (!created) {
          res.status(409).json({ error: 'Staff admin account has already been set up.' });
          return;
        }
      }

      const token = createStaffToken(newUser);
      res.status(201).json({ token, user: toPublicStaffAccount(newUser) });
    } catch (error) {
      console.error('Staff claim error:', error);
      res.status(500).json({ error: 'Failed to create administrator account.' });
    }
  });

  // Staff Username & Password Login
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    try {
      const username = normalizeUsername(req.body?.username);
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!username || !password) {
        res.status(400).json({ error: 'Username and password are required.' });
        return;
      }

      const envAdmin = getEnvAdminCredentials();
      if (
        envAdmin &&
        timingSafeCompareText(username, envAdmin.username) &&
        timingSafeCompareText(password, envAdmin.password)
      ) {
        const envUser: StoredStaffUser = {
          id: 'env-admin',
          username: envAdmin.username,
          fullName: 'Primary Administrator',
          role: 'admin',
          passwordSalt: '',
          passwordHash: '',
          active: true,
          createdAt: new Date(0).toISOString(),
          lastLoginAt: new Date().toISOString(),
        };
        res.json({
          token: createStaffToken(envUser),
          user: toPublicStaffAccount(envUser),
        });
        return;
      }

      const staffUser = await findStoredStaffByUsername(username);
      if (!staffUser || !verifyPasswordHash(password, staffUser.passwordSalt, staffUser.passwordHash)) {
        res.status(401).json({ error: 'Invalid staff username or password.' });
        return;
      }

      if (!staffUser.active) {
        res.status(403).json({ error: 'This staff account has been disabled. Contact an administrator.' });
        return;
      }

      const now = new Date().toISOString();
      staffUser.lastLoginAt = now;

      const supabase = getSupabaseClient();
      let updatedSupabase = false;
      if (supabase) {
        const { error: updErr } = await supabase
          .from('staff_users')
          .update({ last_login_at: now })
          .eq('id', staffUser.id);
        if (!updErr) {
          updatedSupabase = true;
        } else if (!isMissingStaffTableError(updErr)) {
          console.error('Supabase last_login_at update error:', updErr);
        }
      }
      if (!updatedSupabase) {
        await mutateDatabase((db) => {
          const target = db.staffUsers.find((u) => u.id === staffUser.id);
          if (target) target.lastLoginAt = now;
        });
      }

      res.json({
        token: createStaffToken(staffUser),
        user: toPublicStaffAccount(staffUser),
      });
    } catch (error) {
      console.error('Staff login error:', error);
      res.status(500).json({ error: 'Authentication failed.' });
    }
  });

  // Staff Self Password Change
  app.post('/api/admin/change-password', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.staffUser!.id;
      if (userId === 'env-admin') {
        res.status(400).json({
          error: 'Environment-configured admin credentials are managed in server Secrets.',
        });
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (!currentPassword || newPassword.length < 8 || newPassword.length > 128) {
        res.status(400).json({
          error: 'Current password and a new password (8-128 characters) are required.',
        });
        return;
      }

      const existing = await findStoredStaffById(userId);
      if (!existing || !verifyPasswordHash(currentPassword, existing.passwordSalt, existing.passwordHash)) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const { salt, hash } = hashPassword(newPassword);
      const supabase = getSupabaseClient();
      let updatedInSupabase = false;

      if (supabase) {
        const { error: updErr } = await supabase
          .from('staff_users')
          .update({ password_salt: salt, password_hash: hash })
          .eq('id', userId);
        if (!updErr) {
          updatedInSupabase = true;
        } else if (!isMissingStaffTableError(updErr)) {
          res.status(500).json({ error: 'Failed to update password.' });
          return;
        }
      }

      if (!updatedInSupabase) {
        await mutateDatabase((db) => {
          const target = db.staffUsers.find((u) => u.id === userId);
          if (target) {
            target.passwordSalt = salt;
            target.passwordHash = hash;
          }
        });
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ error: 'Failed to update password.' });
    }
  });

  // Staff Management (Admin Role Only)
  app.get('/api/admin/staff', requireAdmin, requireAdminRole, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const { users, source } = await listStoredStaffUsers();
      res.json({
        staffStorage: source,
        staff: users.map(toPublicStaffAccount),
      });
    } catch (error) {
      console.error('List staff error:', error);
      res.status(500).json({ error: 'Unable to load staff accounts.' });
    }
  });

  app.post('/api/admin/staff', requireAdmin, requireAdminRole, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const username = normalizeUsername(req.body?.username);
      const fullName = cleanText(req.body?.fullName, 80);
      const role: StaffRole = req.body?.role === 'admin' ? 'admin' : 'staff';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!isValidUsername(username)) {
        res.status(400).json({
          error: 'Username must be 3-32 characters (letters, numbers, dot, underscore, or hyphen).',
        });
        return;
      }
      if (fullName.length < 2) {
        res.status(400).json({ error: 'Staff full name is required.' });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
        return;
      }

      const existing = await findStoredStaffByUsername(username);
      if (existing) {
        res.status(409).json({ error: `Username "${username}" is already taken.` });
        return;
      }

      const { salt, hash } = hashPassword(password);
      const newStaff: StoredStaffUser = {
        id: crypto.randomUUID(),
        username,
        fullName,
        role,
        passwordSalt: salt,
        passwordHash: hash,
        active: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
      };

      const supabase = getSupabaseClient();
      let insertedInSupabase = false;
      if (supabase) {
        const { error: insErr } = await supabase.from('staff_users').insert({
          id: newStaff.id,
          username: newStaff.username,
          full_name: newStaff.fullName,
          role: newStaff.role,
          password_salt: newStaff.passwordSalt,
          password_hash: newStaff.passwordHash,
          active: newStaff.active,
          created_at: newStaff.createdAt,
          last_login_at: null,
        });
        if (!insErr) {
          insertedInSupabase = true;
        } else if (insErr.code === '23505') {
          res.status(409).json({ error: `Username "${username}" is already taken.` });
          return;
        } else if (!isMissingStaffTableError(insErr)) {
          console.error('Supabase create staff error:', insErr);
          res.status(500).json({ error: 'Failed to create staff account.' });
          return;
        }
      }

      if (!insertedInSupabase) {
        const added = await mutateDatabase((db) => {
          if (db.staffUsers.some((u) => u.username === username)) return false;
          db.staffUsers.push(newStaff);
          return true;
        });
        if (!added) {
          res.status(409).json({ error: `Username "${username}" is already taken.` });
          return;
        }
      }

      res.status(201).json({ staff: toPublicStaffAccount(newStaff) });
    } catch (error) {
      console.error('Create staff error:', error);
      res.status(500).json({ error: 'Unable to create staff account.' });
    }
  });

  app.patch('/api/admin/staff/:id', requireAdmin, requireAdminRole, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const activeInput = req.body?.active;
      const roleInput = req.body?.role;
      const passwordInput = req.body?.password;

      if (req.staffUser?.id === id && activeInput === false) {
        res.status(400).json({ error: 'You cannot disable your own active account.' });
        return;
      }
      if (req.staffUser?.id === id && roleInput === 'staff') {
        res.status(400).json({ error: 'You cannot remove your own admin role.' });
        return;
      }
      if (passwordInput !== undefined) {
        if (typeof passwordInput !== 'string' || passwordInput.length < 8 || passwordInput.length > 128) {
          res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
          return;
        }
      }

      const supabase = getSupabaseClient();
      let updatedSupabase: StoredStaffUser | null = null;
      let usedSupabase = false;

      if (supabase) {
        const patch: Record<string, unknown> = {};
        if (typeof activeInput === 'boolean') patch.active = activeInput;
        if (roleInput === 'admin' || roleInput === 'staff') patch.role = roleInput;
        if (typeof passwordInput === 'string') {
          const { salt, hash } = hashPassword(passwordInput);
          patch.password_salt = salt;
          patch.password_hash = hash;
        }

        const { data, error } = await supabase
          .from('staff_users')
          .update(patch)
          .eq('id', id)
          .select()
          .maybeSingle();

        if (!error) {
          usedSupabase = true;
          updatedSupabase = data ? mapSupabaseStaffRow(data as SupabaseStaffRow) : null;
        } else if (!isMissingStaffTableError(error)) {
          console.error('Supabase update staff error:', error);
          res.status(500).json({ error: 'Failed to update staff account.' });
          return;
        }
      }

      if (usedSupabase) {
        if (!updatedSupabase) {
          res.status(404).json({ error: 'Staff account not found.' });
          return;
        }
        res.json({ staff: toPublicStaffAccount(updatedSupabase) });
        return;
      }

      const updatedLocal = await mutateDatabase((db) => {
        const target = db.staffUsers.find((u) => u.id === id);
        if (!target) return null;
        if (typeof activeInput === 'boolean') target.active = activeInput;
        if (roleInput === 'admin' || roleInput === 'staff') target.role = roleInput;
        if (typeof passwordInput === 'string') {
          const { salt, hash } = hashPassword(passwordInput);
          target.passwordSalt = salt;
          target.passwordHash = hash;
        }
        return target;
      });

      if (!updatedLocal) {
        res.status(404).json({ error: 'Staff account not found.' });
        return;
      }
      res.json({ staff: toPublicStaffAccount(updatedLocal) });
    } catch (error) {
      console.error('Update staff error:', error);
      res.status(500).json({ error: 'Failed to update staff account.' });
    }
  });

  app.delete('/api/admin/staff/:id', requireAdmin, requireAdminRole, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (req.staffUser?.id === id) {
        res.status(400).json({ error: 'You cannot delete your own signed-in account.' });
        return;
      }

      const supabase = getSupabaseClient();
      let deletedInSupabase = false;
      if (supabase) {
        const { data, error } = await supabase
          .from('staff_users')
          .delete()
          .eq('id', id)
          .select('id')
          .maybeSingle();
        if (!error) {
          deletedInSupabase = true;
          if (!data) {
            res.status(404).json({ error: 'Staff account not found.' });
            return;
          }
        } else if (!isMissingStaffTableError(error)) {
          res.status(500).json({ error: 'Failed to delete staff account.' });
          return;
        }
      }

      if (!deletedInSupabase) {
        const removed = await mutateDatabase((db) => {
          const idx = db.staffUsers.findIndex((u) => u.id === id);
          if (idx === -1) return false;
          db.staffUsers.splice(idx, 1);
          return true;
        });
        if (!removed) {
          res.status(404).json({ error: 'Staff account not found.' });
          return;
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error('Delete staff error:', error);
      res.status(500).json({ error: 'Unable to delete staff account.' });
    }
  });

  // Protected Admin Routes
  app.get('/api/admin/enquiries', requireAdmin, async (_req: Request, res: Response) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      const [enqRes, notifRes] = await Promise.all([
        supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('admin_notifications').select('*').order('created_at', { ascending: false }),
      ]);

      if (enqRes.error) {
        console.error('Supabase enquiries fetch error:', enqRes.error);
        res.status(500).json({
          error:
            'Unable to query Supabase enquiries table. Please run supabase/schema.sql in Supabase SQL Editor.',
        });
        return;
      }

      const enquiries = ((enqRes.data || []) as SupabaseEnquiryRow[]).map(mapSupabaseEnquiryRow);
      const notifications = ((notifRes.data || []) as SupabaseNotificationRow[]).map(
        mapSupabaseNotificationRow
      );

      res.json({
        storage: 'supabase',
        enquiries,
        notifications,
        unreadCount: notifications.filter((n) => !n.read).length,
      });
      return;
    }

    const db = await readDatabase();
    res.json({
      storage: 'local',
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

    const supabase = getSupabaseClient();
    if (supabase) {
      const patch: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (statusInput !== undefined) {
        patch.status = statusInput as EnquiryStatus;
      }
      if (typeof notesInput === 'string') {
        patch.admin_notes = notesInput.trim().slice(0, 2000);
      }

      const { data, error } = await supabase
        .from('enquiries')
        .update(patch)
        .eq('id', id)
        .select()
        .single();

      if (error || !data) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }

      res.json({ enquiry: mapSupabaseEnquiryRow(data as SupabaseEnquiryRow) });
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
    const supabase = getSupabaseClient();
    let removedPhotos: UploadedPhotoMeta[] = [];

    if (supabase) {
      const { data, error } = await supabase
        .from('enquiries')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error || !data) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      const mapped = mapSupabaseEnquiryRow(data as SupabaseEnquiryRow);
      removedPhotos = mapped.serviceDetails?.photos || [];
    } else {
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
      removedPhotos = removed.serviceDetails?.photos || [];
    }

    for (const photo of removedPhotos) {
      if (/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(photo.filename)) {
        const filePath = path.resolve(UPLOADS_DIR, photo.filename);
        if (filePath.startsWith(UPLOADS_DIR + path.sep)) {
          await fsp.unlink(filePath).catch(() => {});
        }
      }
    }

    res.json({ success: true });
  });

  app.patch('/api/admin/notifications/read-all', requireAdmin, async (_req: Request, res: Response) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase
        .from('admin_notifications')
        .update({ read: true })
        .eq('read', false);
      if (error) {
        console.error('Supabase mark read error:', error);
        res.status(500).json({ error: 'Failed to update notifications.' });
        return;
      }
      res.json({ success: true });
      return;
    }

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
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      })
    );
    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite dev middleware:', err);
    });

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }

      const isPageRequest =
        req.method === 'GET' &&
        !req.path.startsWith('/@') &&
        !req.path.startsWith('/src/') &&
        !req.path.startsWith('/node_modules/') &&
        path.extname(req.path) === '';

      if (isPageRequest) {
        try {
          const vite = await vitePromise;
          const htmlPath = path.resolve(__dirname, 'index.html');
          let template = await fsp.readFile(htmlPath, 'utf8');
          template = await vite.transformIndexHtml(req.originalUrl, template);
          template = injectSeoIntoHtml(template, req.path);
          res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
          return;
        } catch (err) {
          try {
            const vite = await vitePromise;
            vite.ssrFixStacktrace(err as Error);
          } catch {
            // ignore
          }
          next(err);
          return;
        }
      }

      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distHtmlPath = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir, { index: false }));
    app.get('*', async (req: Request, res: Response, next: NextFunction) => {
      try {
        const rawHtml = await fsp.readFile(distHtmlPath, 'utf8');
        const html = injectSeoIntoHtml(rawHtml, req.path);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const mode = getSupabaseClient() ? 'Supabase PostgreSQL' : 'Local JSON Store';
    console.log(`GC POWER SOLUTION server listening on http://0.0.0.0:${PORT} (${mode})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
