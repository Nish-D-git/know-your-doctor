import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const DRAFT_UPLOADS_DIR = path.join(__dirname, 'uploads', 'drafts');
const PUBLIC_UPLOADS_DIR = path.join(__dirname, 'uploads', 'public');

const SESSION_COOKIE = 'kyd_local_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB

// In-memory session & rate-limit state (cleared on restart)
const sessions = new Map(); // token -> { username, expiresAt }
const loginAttempts = new Map(); // ip -> { count, resetAt }

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const folder of ['portraits', 'gallery', 'cases']) {
    fs.mkdirSync(path.join(DRAFT_UPLOADS_DIR, folder), { recursive: true });
    fs.mkdirSync(path.join(PUBLIC_UPLOADS_DIR, folder), { recursive: true });
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function createInitialPortfolio() {
  return {
    doctor: {
      id: 'local-profile',
      full_name: 'Dr. [Doctor Name]',
      designation: 'Dentist / Dental Surgeon',
      qualifications_summary: '[BDS / MDS — Placeholder]',
      years_of_experience: '[X]+ Years',
      registration_number: '[Dental Council Reg. No. Placeholder]',
      hero_intro:
        'Calm, transparent, evidence-based dental care tailored to your comfort and long-term oral health.',
      portrait_url: '/images/placeholder-doctor.jpg',
      portrait_storage_path: '',
      portrait_is_draft: false,
      portrait_alt: 'Placeholder portrait of a dental surgeon in clinical attire',
      about_intro:
        'Dr. [Doctor Name] practices at [Clinic Name] with a focus on unhurried consultations, clear explanations, and conservative treatment planning. [Replace with verified clinical biography.]',
      philosophy:
        'Clear explanations, gentle clinical technique, and preventive-first dentistry help patients make confident decisions about their long-term oral health.',
      specialization_summary: 'General, Restorative & Preventive Dentistry (Placeholder)',
      patient_care_approach:
        'Every consultation begins with listening carefully to your concerns, explaining available options clearly without pressure, and tailoring treatment comfort to your individual needs.',
      professional_interests: [
        'Preventive Dentistry (Placeholder)',
        'Minimally Invasive Restorations (Placeholder)',
        'Patient Education (Placeholder)',
        'Digital Dental Planning (Placeholder)',
      ],
      meta_title: 'Dr. [Doctor Name] — Know Your Doctor | Dentist Portfolio',
      meta_description:
        'Learn about Dr. [Doctor Name], explore qualifications, dental treatments, clinic hours, and contact information at [Clinic Name].',
      is_placeholder: true,
      updated_at: new Date().toISOString(),
    },
    clinic: {
      clinic_name: '[Clinic Name]',
      tagline: 'Calm, patient-focused dental care (Placeholder)',
      address_line: '[Clinic Street Address, Building / Floor Placeholder]',
      city_state_zip: '[City, State, Postal Code]',
      phone: '+91 00000 00000',
      whatsapp: '910000000000',
      email: 'clinic@example.com',
      google_maps_url: 'https://maps.google.com/?q=dental+clinic',
      map_embed_url: '',
      opening_hours: [
        { day: 'Monday – Friday', hours: '09:30 AM – 01:30 PM, 04:00 PM – 08:00 PM', closed: false },
        { day: 'Saturday', hours: '09:30 AM – 02:00 PM', closed: false },
        { day: 'Sunday', hours: 'Closed', closed: true },
      ],
      weekly_holidays: 'Sunday (Placeholder)',
      appointment_note:
        'Submitting an appointment enquiry does not confirm an appointment. Our clinic team will contact you to confirm availability.',
    },
    education: [
      {
        id: 'edu-1',
        degree: '[Degree Placeholder, e.g. BDS]',
        institution: '[Dental College Name Placeholder]',
        university: '[University Name Placeholder]',
        graduation_year: '[Year]',
        certifications: '[Optional Additional Certification Placeholder]',
        sort_order: 1,
      },
      {
        id: 'edu-2',
        degree: '[Postgraduate / Fellowship Placeholder]',
        institution: '[Institution Name Placeholder]',
        university: '[University / Awarding Body Placeholder]',
        graduation_year: '[Year]',
        certifications: '[Optional Focus Area or Honors Placeholder]',
        sort_order: 2,
      },
    ],
    experience: [
      {
        id: 'exp-1',
        organization: '[Clinic Name]',
        position: 'Principal Dentist / Dental Surgeon (Placeholder)',
        duration: '[Start Year] – Present',
        location: '[City Placeholder]',
        responsibilities: [
          'Comprehensive oral examinations and individualized treatment planning (Placeholder)',
          'Preventive oral health education and follow-up care (Placeholder)',
          'Clinical sterilization protocols and quality assurance (Placeholder)',
        ],
        is_current: true,
        sort_order: 1,
      },
      {
        id: 'exp-2',
        organization: '[Previous Clinic / Hospital Placeholder]',
        position: 'Associate Dental Surgeon (Placeholder)',
        duration: '[Start Year] – [End Year]',
        location: '[City Placeholder]',
        responsibilities: [
          'Routine restorative and endodontic care (Placeholder)',
          'Multidisciplinary consultation and patient comfort support (Placeholder)',
        ],
        is_current: false,
        sort_order: 2,
      },
    ],
    specializations: [
      { id: 'spec-1', title: 'General Dentistry', category: 'Core Care', description: 'Routine check-ups, digital diagnostics, gentle cleanings, and conservative fillings focused on lasting oral health.', icon_name: 'Stethoscope', sort_order: 1 },
      { id: 'spec-2', title: 'Root Canal Treatment', category: 'Endodontics', description: 'Precision-guided treatment designed to save natural teeth while keeping every visit calm and comfortable.', icon_name: 'ShieldCheck', sort_order: 2 },
      { id: 'spec-3', title: 'Dental Implants', category: 'Restorative', description: 'Long-term tooth-replacement options thoughtfully planned for bite harmony, function, and natural appearance.', icon_name: 'Layers', sort_order: 3 },
      { id: 'spec-4', title: 'Cosmetic Dentistry', category: 'Aesthetics', description: 'Conservative aesthetic enhancements that respect healthy natural tooth structure and balanced proportions.', icon_name: 'Sparkles', sort_order: 4 },
      { id: 'spec-5', title: 'Teeth Whitening', category: 'Aesthetics', description: 'Dentist-supervised brightening options aiming for safe, gradual, and natural-looking shade improvement.', icon_name: 'Sun', sort_order: 5 },
      { id: 'spec-6', title: 'Orthodontics', category: 'Alignment', description: 'Personalized alignment consultations exploring modern braces and clear aligner suitability.', icon_name: 'AlignCenter', sort_order: 6 },
      { id: 'spec-7', title: 'Smile Designing', category: 'Aesthetics', description: 'Carefully planned aesthetic consultations aligning facial harmony, shade, and healthy bite function.', icon_name: 'Smile', sort_order: 7 },
      { id: 'spec-8', title: 'Preventive Dental Care', category: 'Prevention', description: 'Early screenings, oral hygiene coaching, fluoride care, and sealants to protect teeth proactively.', icon_name: 'HeartPulse', sort_order: 8 },
    ],
    achievements: [
      { id: 'ach-1', title: '[Sample Professional Award Placeholder]', category: 'Award', issuer: '[Issuing Organization Placeholder]', year: '[Year]', description: '[Add verified recognition or clinical honor details.]', sort_order: 1 },
      { id: 'ach-2', title: '[Sample Workshop / Certification Placeholder]', category: 'Certification', issuer: '[Training Institute Placeholder]', year: '[Year]', description: 'Add continuing dental education workshops, conferences, or publications.', sort_order: 2 },
      { id: 'ach-3', title: '[Sample Dental Association Membership]', category: 'Membership', issuer: '[Association Name Placeholder]', year: '[Year]', description: 'List active memberships in recognized dental societies or councils.', sort_order: 3 },
    ],
    gallery: [
      { id: 'gal-1', title: 'Modern Treatment Suite (Placeholder)', category: 'Equipment', caption: 'Illustrative clinic operatory photograph (placeholder).', image_url: '/images/placeholder-suite.jpg', storage_path: '', is_draft_asset: false, consent_confirmed: true, sort_order: 1 },
      { id: 'gal-2', title: 'Calm Reception Lounge (Placeholder)', category: 'Clinic', caption: 'Illustrative patient waiting lounge photograph (placeholder).', image_url: '/images/placeholder-lounge.jpg', storage_path: '', is_draft_asset: false, consent_confirmed: true, sort_order: 2 },
    ],
    socialLinks: [
      { id: 'soc-1', platform: 'LinkedIn', label: 'Professional Profile (Placeholder)', url: 'https://linkedin.com', sort_order: 1 },
      { id: 'soc-2', platform: 'Instagram', label: 'Clinic Updates (Placeholder)', url: 'https://instagram.com', sort_order: 2 },
    ],
    orthodontistCv: {
      enabled: true,
      heading: 'Know Your Orthodontist',
      subtitle: 'Interactive Digital Curriculum Vitae — Qualifications, Specializations & Credentials',
      orthodontic_focus:
        '[Describe the doctor’s specific clinical focus in orthodontics, dentofacial orthopedics, or restorative dentistry.]',
      clinical_highlights: [
        'Digital diagnostics & individualized treatment planning (Placeholder)',
        'Conservative, patient-centered orthodontic & restorative care (Placeholder)',
        'Strict sterilization, safety & evidence-based protocols (Placeholder)',
      ],
      languages_spoken: ['English (Placeholder)'],
      memberships_summary: '[Add active memberships in recognized dental and orthodontic associations.]',
    },
  };
}

function createInitialSmileCases() {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-case-1',
      title: 'Sample Orthodontic Alignment Case (Placeholder)',
      treatment_type: 'Fixed Orthodontic / Clear Aligner Therapy (Placeholder)',
      category: 'Orthodontics',
      duration: '[X] Months (Placeholder)',
      description:
        'Illustrative educational diagram demonstrating the interactive comparison view (not a real patient photograph).',
      case_details:
        'Use this space to explain clinical objectives, biomechanics, retention strategy, and expected visit cadence without including any patient-identifying details.',
      before_image_url: '/images/smile-before-placeholder.svg',
      before_storage_path: '',
      before_is_draft: false,
      after_image_url: '/images/smile-after-placeholder.svg',
      after_storage_path: '',
      after_is_draft: false,
      additional_images: [],
      status: 'published',
      consent_confirmed: true,
      sort_order: 1,
      published_at: now,
      updated_at: now,
    },
  ];
}

function loadStore() {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initialUsername = (process.env.LOCAL_ADMIN_USERNAME || 'admin').trim();
    const initialPassword = process.env.LOCAL_ADMIN_PASSWORD || 'doctor@123';
    const initialPortfolio = createInitialPortfolio();
    const now = new Date().toISOString();
    const store = {
      admin: {
        id: 'local-admin-1',
        username: initialUsername,
        display_name: 'Doctor Administrator',
        role: 'owner',
        passwordHash: hashPassword(initialPassword),
        updated_at: now,
      },
      draft: structuredClone(initialPortfolio),
      draftMeta: {
        hasUnpublishedChanges: false,
        lastSavedNote: 'Synced with initial published placeholder',
        draftUpdatedAt: now,
      },
      published: {
        id: 'pub-v1',
        profile_id: 'local-profile',
        version_number: 1,
        snapshot: structuredClone(initialPortfolio),
        publish_note: 'Initial placeholder profile',
        is_current: true,
        published_at: now,
      },
      smileCases: createInitialSmileCases(),
      enquiries: [],
    };
    saveStore(store);
    return store;
  }

  const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  // Non-destructive upgrade for existing local store.json files
  if (!parsed.draft.orthodontistCv) {
    parsed.draft.orthodontistCv = createInitialPortfolio().orthodontistCv;
  }
  if (!parsed.published.snapshot.orthodontistCv) {
    parsed.published.snapshot.orthodontistCv = createInitialPortfolio().orthodontistCv;
  }
  if (!parsed.draft.siteSettings) {
    parsed.draft.siteSettings = {};
  }
  if (!parsed.published.snapshot.siteSettings) {
    parsed.published.snapshot.siteSettings = {};
  }
  if (!Array.isArray(parsed.smileCases)) {
    parsed.smileCases = createInitialSmileCases();
  }
  return parsed;
}

function saveStore(store) {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH); // Atomic replace on disk
}

function parseCookies(header) {
  const map = {};
  if (!header) return map;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    map[k] = decodeURIComponent(v);
  }
  return map;
}

function getAuthenticatedSession(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { token, ...session };
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_JSON_BYTES) {
        reject(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

function readBinaryBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(new Error('File exceeds 4 MB limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function detectMagicType(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: 'png', mime: 'image/png' };
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function isSafeSegment(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9._-]+$/.test(value) && !value.includes('..');
}

function mimeFromExt(filePath) {
  if (filePath.endsWith('.webp')) return 'image/webp';
  if (filePath.endsWith('.png')) return 'image/png';
  return 'image/jpeg';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfter: 0 };
  }
  if (entry.count >= 6) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfter: 0 };
}

function recordFailedLogin(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
  } else {
    entry.count += 1;
  }
}

function publicAdminView(admin) {
  return {
    id: admin.id,
    user_id: admin.id,
    email: admin.username,
    display_name: admin.display_name,
    role: admin.role,
    is_active: true,
  };
}

function buildWorkspaceResponse(store) {
  return {
    profileId: 'local-profile',
    draft: store.draft,
    metadata: {
      hasUnpublishedChanges: Boolean(store.draftMeta.hasUnpublishedChanges),
      lastSavedNote: store.draftMeta.lastSavedNote || '',
      draftUpdatedAt: store.draftMeta.draftUpdatedAt || null,
      lastPublishedAt: store.published?.published_at || null,
      publishedVersion: store.published?.version_number || 1,
      isPublished: Boolean(store.published),
    },
    signedPreviewUrls: {
      gallery: {},
    },
  };
}

function promoteDraftFileIfLocal(storagePath, folder) {
  const safeFolder =
    folder === 'portraits' || folder === 'cases' ? folder : 'gallery';
  const fileName = path.basename(storagePath);
  if (!isSafeSegment(fileName)) return null;

  const draftFile = path.join(DRAFT_UPLOADS_DIR, safeFolder, fileName);
  if (!fs.existsSync(draftFile)) return null;

  const ext = path.extname(fileName).toLowerCase() || '.webp';
  const newName = `${crypto.randomUUID()}${ext}`;
  const publicFile = path.join(PUBLIC_UPLOADS_DIR, safeFolder, newName);
  fs.copyFileSync(draftFile, publicFile);
  return {
    publicPath: `${safeFolder}/${newName}`,
    publicUrl: `/api/media/${safeFolder}/${newName}`,
  };
}

function isAllowedMediaFolder(folder) {
  return folder === 'portraits' || folder === 'gallery' || folder === 'cases';
}

function createApiMiddleware() {
  // Ensure initial store exists immediately on server startup
  loadStore();

  return async function handleApi(req, res, next) {
    const rawUrl = req.url || '';
    if (!rawUrl.startsWith('/api/')) {
      return next();
    }

    const url = new URL(rawUrl, 'http://localhost');
    const pathname = url.pathname;
    const method = (req.method || 'GET').toUpperCase();
    const ip = req.socket?.remoteAddress || 'local';

    try {
      // ── Health / Mode Check ──────────────────────────────────────────────
      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, { ok: true, mode: 'local' });
      }

      // ── Public Media (published images only) ─────────────────────────────
      if (pathname.startsWith('/api/media/') && method === 'GET') {
        const [, , , folder, fileName] = pathname.split('/');
        if (!isAllowedMediaFolder(folder) || !isSafeSegment(fileName)) {
          return sendJson(res, 400, { error: 'Invalid media path.' });
        }
        const target = path.join(PUBLIC_UPLOADS_DIR, folder, fileName);
        if (!fs.existsSync(target)) {
          return sendJson(res, 404, { error: 'Image not found.' });
        }
        res.writeHead(200, {
          'Content-Type': mimeFromExt(target),
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        });
        fs.createReadStream(target).pipe(res);
        return;
      }

      // ── Public Smile Gallery (published & consented cases ONLY) ──────────
      if (pathname === '/api/public/smile-cases' && method === 'GET') {
        const store = loadStore();
        const published = (store.smileCases || [])
          .filter((c) => c.status === 'published' && c.consent_confirmed === true)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
        return sendJson(res, 200, { items: published });
      }

      // ── Public Published Profile ─────────────────────────────────────────
      if (pathname === '/api/public/profile' && method === 'GET') {
        const store = loadStore();
        return sendJson(res, 200, {
          data: store.published.snapshot,
          publishedAt: store.published.published_at,
          versionNumber: store.published.version_number,
        });
      }

      // ── Public Appointment Enquiry Submit (INSERT only) ──────────────────
      if (pathname === '/api/public/enquiry' && method === 'POST') {
        const body = await readJsonBody(req);
        const name = String(body.patient_name || '').trim();
        const phone = String(body.phone || '').trim();
        if (name.length < 2 || phone.length < 6) {
          return sendJson(res, 400, { error: 'Please provide your name and a valid phone number.' });
        }
        const store = loadStore();
        store.enquiries.unshift({
          id: crypto.randomUUID(),
          patient_name: name.slice(0, 140),
          phone: phone.slice(0, 40),
          email: String(body.email || '').trim().slice(0, 254),
          preferred_date: String(body.preferred_date || '').trim().slice(0, 40),
          preferred_time: String(body.preferred_time || '').trim().slice(0, 60),
          treatment_interest: String(body.treatment_interest || '').trim().slice(0, 160),
          message: String(body.message || '').trim().slice(0, 1500),
          status: 'new',
          created_at: new Date().toISOString(),
        });
        saveStore(store);
        return sendJson(res, 201, { ok: true });
      }

      // ── Auth: Session Check ──────────────────────────────────────────────
      if (pathname === '/api/auth/me' && method === 'GET') {
        const session = getAuthenticatedSession(req);
        if (!session) {
          return sendJson(res, 200, { authenticated: false, admin: null });
        }
        const store = loadStore();
        return sendJson(res, 200, {
          authenticated: true,
          admin: publicAdminView(store.admin),
        });
      }

      // ── Auth: Login ──────────────────────────────────────────────────────
      if (pathname === '/api/auth/login' && method === 'POST') {
        const rl = checkRateLimit(ip);
        if (!rl.allowed) {
          return sendJson(res, 429, {
            error: `Too many failed attempts. Please wait ${rl.retryAfter}s before trying again.`,
          });
        }

        const body = await readJsonBody(req);
        const username = String(body.username || body.email || '').trim();
        const password = String(body.password || '');

        const store = loadStore();
        const userMatches = username.toLowerCase() === store.admin.username.toLowerCase();
        const passMatches = verifyPassword(password, store.admin.passwordHash);

        if (!userMatches || !passMatches) {
          recordFailedLogin(ip);
          return sendJson(res, 401, { error: 'Invalid username or password.' });
        }

        loginAttempts.delete(ip);
        const token = crypto.randomBytes(32).toString('hex');
        sessions.set(token, {
          username: store.admin.username,
          expiresAt: Date.now() + SESSION_TTL_MS,
        });

        const cookie = `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`;
        return sendJson(
          res,
          200,
          { ok: true, admin: publicAdminView(store.admin) },
          { 'Set-Cookie': cookie }
        );
      }

      // ── Auth: Logout ─────────────────────────────────────────────────────
      if (pathname === '/api/auth/logout' && method === 'POST') {
        const session = getAuthenticatedSession(req);
        if (session) sessions.delete(session.token);
        const clearCookie = `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
      }

      // ── EVERYTHING BELOW REQUIRES VALID ADMIN SESSION ────────────────────
      const session = getAuthenticatedSession(req);
      if (!session) {
        return sendJson(res, 401, { error: 'Unauthorized: please sign in.' });
      }

      // ── Private Draft Media (admin-only) ─────────────────────────────────
      if (pathname.startsWith('/api/admin/media/') && method === 'GET') {
        const [, , , , folder, fileName] = pathname.split('/');
        if (!isAllowedMediaFolder(folder) || !isSafeSegment(fileName)) {
          return sendJson(res, 400, { error: 'Invalid media path.' });
        }
        const target = path.join(DRAFT_UPLOADS_DIR, folder, fileName);
        if (!fs.existsSync(target)) {
          return sendJson(res, 404, { error: 'Draft image not found.' });
        }
        res.writeHead(200, {
          'Content-Type': mimeFromExt(target),
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
        });
        fs.createReadStream(target).pipe(res);
        return;
      }

      // ── Private Draft Image Upload (magic-byte validated) ────────────────
      if (pathname === '/api/admin/upload' && method === 'POST') {
        const reqFolder = url.searchParams.get('folder') || 'gallery';
        const folder = isAllowedMediaFolder(reqFolder) ? reqFolder : 'gallery';
        const buf = await readBinaryBody(req, MAX_UPLOAD_BYTES);
        const magic = detectMagicType(buf);
        if (!magic) {
          return sendJson(res, 400, {
            error: 'Invalid image file. Only JPG, PNG, and WebP images are permitted.',
          });
        }
        const fileName = `${crypto.randomUUID()}.${magic.ext}`;
        const dest = path.join(DRAFT_UPLOADS_DIR, folder, fileName);
        fs.writeFileSync(dest, buf);
        return sendJson(res, 201, {
          storagePath: `${folder}/${fileName}`,
          previewUrl: `/api/admin/media/${folder}/${fileName}`,
          isDraftAsset: true,
        });
      }

      // ── Workspace Load ───────────────────────────────────────────────────
      if (pathname === '/api/admin/workspace' && method === 'GET') {
        const store = loadStore();
        return sendJson(res, 200, buildWorkspaceResponse(store));
      }

      // ── Save Draft (never touches published snapshot) ────────────────────
      if (pathname === '/api/admin/draft' && method === 'PUT') {
        const body = await readJsonBody(req);
        if (!body.draft || !body.draft.doctor || !body.draft.clinic) {
          return sendJson(res, 400, { error: 'Invalid draft payload.' });
        }
        const store = loadStore();
        const now = new Date().toISOString();
        store.draft = {
          ...body.draft,
          doctor: {
            ...body.draft.doctor,
            updated_at: now,
          },
        };
        store.draftMeta = {
          hasUnpublishedChanges: true,
          lastSavedNote: String(body.note || 'Saved draft changes').slice(0, 300),
          draftUpdatedAt: now,
        };
        saveStore(store);
        return sendJson(res, 200, buildWorkspaceResponse(store));
      }

      // ── Atomic Publish (promotes draft assets & swaps live snapshot) ─────
      if (pathname === '/api/admin/publish' && method === 'POST') {
        const body = await readJsonBody(req);
        const store = loadStore();
        const candidate = structuredClone(body.draft || store.draft);

        if (candidate.doctor?.portrait_is_draft && candidate.doctor?.portrait_storage_path) {
          const promoted = promoteDraftFileIfLocal(candidate.doctor.portrait_storage_path, 'portraits');
          if (promoted) {
            candidate.doctor.portrait_url = promoted.publicUrl;
            candidate.doctor.portrait_storage_path = promoted.publicPath;
            candidate.doctor.portrait_is_draft = false;
          }
        }

        if (Array.isArray(candidate.gallery)) {
          for (const item of candidate.gallery) {
            if (item.is_draft_asset && item.storage_path) {
              const promoted = promoteDraftFileIfLocal(item.storage_path, 'gallery');
              if (promoted) {
                item.image_url = promoted.publicUrl;
                item.storage_path = promoted.publicPath;
                item.is_draft_asset = false;
              }
            }
          }
        }

        const now = new Date().toISOString();
        const nextVersion = (store.published?.version_number || 0) + 1;
        const note = String(body.publishNote || 'Published update').slice(0, 300);

        store.draft = candidate;
        store.published = {
          id: `pub-v${nextVersion}`,
          profile_id: 'local-profile',
          version_number: nextVersion,
          snapshot: structuredClone(candidate),
          publish_note: note,
          is_current: true,
          published_at: now,
        };
        store.draftMeta = {
          hasUnpublishedChanges: false,
          lastSavedNote: `Published v${nextVersion}`,
          draftUpdatedAt: now,
        };
        saveStore(store);

        return sendJson(res, 200, store.published);
      }

      // ── Discard Draft (reverts working copy to published snapshot) ───────
      if (pathname === '/api/admin/discard' && method === 'POST') {
        const store = loadStore();
        const now = new Date().toISOString();
        store.draft = structuredClone(store.published.snapshot);
        store.draftMeta = {
          hasUnpublishedChanges: false,
          lastSavedNote: 'Draft discarded; reverted to published version',
          draftUpdatedAt: now,
        };
        saveStore(store);
        return sendJson(res, 200, buildWorkspaceResponse(store));
      }

      // ── Smile Gallery Admin CRUD (per-case draft / publish / unpublish) ──
      if (pathname === '/api/admin/smile-cases' && method === 'GET') {
        const store = loadStore();
        const items = [...(store.smileCases || [])].sort(
          (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
        );
        return sendJson(res, 200, { items });
      }

      if (pathname === '/api/admin/smile-cases' && method === 'POST') {
        const body = await readJsonBody(req);
        const title = String(body.title || '').trim();
        if (title.length < 2) {
          return sendJson(res, 400, { error: 'Case title must be at least 2 characters.' });
        }
        const store = loadStore();
        const now = new Date().toISOString();
        const newCase = {
          id: crypto.randomUUID(),
          title: title.slice(0, 180),
          treatment_type: String(body.treatment_type || '').trim().slice(0, 180),
          category: String(body.category || 'Orthodontics'),
          duration: String(body.duration || '').trim().slice(0, 100),
          description: String(body.description || '').trim().slice(0, 1200),
          case_details: String(body.case_details || '').trim().slice(0, 2500),
          before_image_url: String(body.before_image_url || ''),
          before_storage_path: String(body.before_storage_path || ''),
          before_is_draft: Boolean(body.before_is_draft),
          after_image_url: String(body.after_image_url || ''),
          after_storage_path: String(body.after_storage_path || ''),
          after_is_draft: Boolean(body.after_is_draft),
          additional_images: Array.isArray(body.additional_images) ? body.additional_images : [],
          status: 'draft', // Always starts as draft!
          consent_confirmed: Boolean(body.consent_confirmed),
          sort_order: (store.smileCases || []).length + 1,
          published_at: null,
          updated_at: now,
        };
        store.smileCases = [...(store.smileCases || []), newCase];
        saveStore(store);
        return sendJson(res, 201, { item: newCase });
      }

      if (pathname.startsWith('/api/admin/smile-cases/')) {
        const parts = pathname.split('/');
        const caseId = parts[4];
        const action = parts[5];
        const store = loadStore();
        const idx = (store.smileCases || []).findIndex((c) => c.id === caseId);
        if (idx === -1) return sendJson(res, 404, { error: 'Smile case not found.' });

        if (!action && method === 'DELETE') {
          store.smileCases.splice(idx, 1);
          saveStore(store);
          return sendJson(res, 200, { ok: true });
        }

        if (!action && method === 'PUT') {
          const body = await readJsonBody(req);
          const prev = store.smileCases[idx];
          const updated = {
            ...prev,
            title: String(body.title ?? prev.title).trim().slice(0, 180),
            treatment_type: String(body.treatment_type ?? prev.treatment_type).trim().slice(0, 180),
            category: String(body.category ?? prev.category),
            duration: String(body.duration ?? prev.duration).trim().slice(0, 100),
            description: String(body.description ?? prev.description).trim().slice(0, 1200),
            case_details: String(body.case_details ?? prev.case_details).trim().slice(0, 2500),
            before_image_url: String(body.before_image_url ?? prev.before_image_url),
            before_storage_path: String(body.before_storage_path ?? prev.before_storage_path),
            before_is_draft: Boolean(body.before_is_draft ?? prev.before_is_draft),
            after_image_url: String(body.after_image_url ?? prev.after_image_url),
            after_storage_path: String(body.after_storage_path ?? prev.after_storage_path),
            after_is_draft: Boolean(body.after_is_draft ?? prev.after_is_draft),
            additional_images: Array.isArray(body.additional_images)
              ? body.additional_images
              : prev.additional_images,
            consent_confirmed: Boolean(body.consent_confirmed ?? prev.consent_confirmed),
            status:
              body.consent_confirmed === false ? 'draft' : prev.status,
            updated_at: new Date().toISOString(),
          };
          store.smileCases[idx] = updated;
          saveStore(store);
          return sendJson(res, 200, { item: updated });
        }

        if (action === 'publish' && method === 'POST') {
          const body = await readJsonBody(req).catch(() => ({}));
          const item = structuredClone(body.item || store.smileCases[idx]);
          if (!item.consent_confirmed) {
            return sendJson(res, 400, {
              error: 'Documented patient consent must be confirmed before publishing a case.',
            });
          }
          if (!item.before_image_url || !item.after_image_url) {
            return sendJson(res, 400, {
              error: 'Please upload both Before and After photographs before publishing.',
            });
          }
          if (item.before_is_draft && item.before_storage_path) {
            const p = promoteDraftFileIfLocal(item.before_storage_path, 'cases');
            if (p) {
              item.before_image_url = p.publicUrl;
              item.before_storage_path = p.publicPath;
              item.before_is_draft = false;
            }
          }
          if (item.after_is_draft && item.after_storage_path) {
            const p = promoteDraftFileIfLocal(item.after_storage_path, 'cases');
            if (p) {
              item.after_image_url = p.publicUrl;
              item.after_storage_path = p.publicPath;
              item.after_is_draft = false;
            }
          }
          if (Array.isArray(item.additional_images)) {
            for (const extra of item.additional_images) {
              if (extra.is_draft && extra.storage_path) {
                const p = promoteDraftFileIfLocal(extra.storage_path, 'cases');
                if (p) {
                  extra.url = p.publicUrl;
                  extra.storage_path = p.publicPath;
                  extra.is_draft = false;
                }
              }
            }
          }
          const now = new Date().toISOString();
          item.status = 'published';
          item.published_at = now;
          item.updated_at = now;
          store.smileCases[idx] = item;
          saveStore(store);
          return sendJson(res, 200, { item });
        }

        if (action === 'unpublish' && method === 'POST') {
          store.smileCases[idx].status = 'draft';
          store.smileCases[idx].updated_at = new Date().toISOString();
          saveStore(store);
          return sendJson(res, 200, { item: store.smileCases[idx] });
        }
      }

      // ── Enquiries Management ─────────────────────────────────────────────
      if (pathname === '/api/admin/enquiries' && method === 'GET') {
        const store = loadStore();
        return sendJson(res, 200, { items: store.enquiries });
      }

      if (pathname.startsWith('/api/admin/enquiries/') && (method === 'PATCH' || method === 'DELETE')) {
        const id = pathname.split('/').pop();
        const store = loadStore();
        const idx = store.enquiries.findIndex((item) => item.id === id);
        if (idx === -1) return sendJson(res, 404, { error: 'Enquiry not found.' });

        if (method === 'DELETE') {
          store.enquiries.splice(idx, 1);
          saveStore(store);
          return sendJson(res, 200, { ok: true });
        }

        const body = await readJsonBody(req);
        if (!['new', 'contacted', 'archived'].includes(body.status)) {
          return sendJson(res, 400, { error: 'Invalid status.' });
        }
        store.enquiries[idx].status = body.status;
        saveStore(store);
        return sendJson(res, 200, { ok: true });
      }

      // ── Update Admin Username / Password (requires current password!) ────
      if (pathname === '/api/admin/credentials' && method === 'POST') {
        const body = await readJsonBody(req);
        const currentPassword = String(body.currentPassword || '');
        const newUsername = body.newUsername !== undefined ? String(body.newUsername).trim() : '';
        const newPassword = body.newPassword !== undefined ? String(body.newPassword) : '';

        const store = loadStore();
        if (!verifyPassword(currentPassword, store.admin.passwordHash)) {
          return sendJson(res, 403, { error: 'Current password is incorrect.' });
        }

        if (newUsername) {
          if (newUsername.length < 3 || newUsername.length > 120) {
            return sendJson(res, 400, { error: 'Username must be between 3 and 120 characters.' });
          }
          store.admin.username = newUsername;
        }

        if (newPassword) {
          if (newPassword.length < 6 || newPassword.length > 200) {
            return sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
          }
          store.admin.passwordHash = hashPassword(newPassword);
        }

        store.admin.updated_at = new Date().toISOString();
        saveStore(store);

        // Keep active session synced with the new username
        session.username = store.admin.username;
        sessions.set(session.token, { username: store.admin.username, expiresAt: session.expiresAt });

        return sendJson(res, 200, {
          ok: true,
          admin: publicAdminView(store.admin),
        });
      }

      return sendJson(res, 404, { error: 'API route not found.' });
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Internal server error.',
      });
    }
  };
}

export function knowYourDoctorLocalApi() {
  const middleware = createApiMiddleware();
  return {
    name: 'know-your-doctor-local-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
