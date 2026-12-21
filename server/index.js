'use strict';

/**
 * MONO // GÖTTINGEN — Zero-Dependency Node.js 22 Ticket & QR Backend
 * Uses native Node 22 http, fetch, and crypto for:
 *  - Stripe Checkout REST API (30 Early Bird @ 7€ -> automatic Student @ 8€)
 *  - Firestore REST API v1 with atomic transactions (monogoe-tickets-db)
 *  - Cryptographic HMAC-SHA256 single-use QR tickets (impossible to forge)
 *  - Firebase Auth RS256 JWT verification for Door Staff QR Scanner (/scanner)
 */

const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { qrToPngBuffer } = require('./qr-png.js');

/* ==========================================================================
   CONFIG
   ========================================================================== */
const PORT = Number(process.env.PORT) || 8080;
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || 'neon-nexus-448914-b8';
const DATABASE_ID = process.env.FIRESTORE_DATABASE_ID || 'monogoe-tickets-db';
const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://monogoe.com').replace(/\/+$/, '');
const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'sahinhaydar545@gmail.com').toLowerCase();

const EVENT_ID = 'mono01';
const EVENT_TITLE = 'mono01 studentenparty';
const EVENT_VENUE = 'einsB · Göttingen';
const EVENT_DATE_LABEL = '30.01 · 21:00 – 03:00';
const EARLY_BIRD_LIMIT = 30;
const EARLY_BIRD_CENTS = 700; // 7,00 €
const STUDENT_CENTS = 800;    // 8,00 €
const MAX_QTY_PER_ORDER = 6;

const STRIPE_SECRET_KEY = (process.env.STRIPE_SECRET_KEY || '').trim();
const TICKET_SIGNING_SECRET = (process.env.TICKET_SIGNING_SECRET || '').trim();
const STRIPE_WEBHOOK_SECRET = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const RESEND_FROM = (process.env.RESEND_FROM || 'MONO Göttingen <tickets@monogoe.com>').trim();
const RESEND_REPLY_TO = (process.env.RESEND_REPLY_TO || OWNER_EMAIL).trim();

const FS_DB_PATH = `projects/${PROJECT_ID}/databases/${DATABASE_ID}`;
const FS_BASE = `https://firestore.googleapis.com/v1/${FS_DB_PATH}/documents`;

let firebaseWebConfig = null;
try {
  const cfgPath = path.join(__dirname, 'firebase-web-config.json');
  if (fs.existsSync(cfgPath)) {
    firebaseWebConfig = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  }
} catch (err) {
  console.warn('firebase-web-config.json unavailable:', err.message);
}

const SCANNER_HTML = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');

/* ==========================================================================
   GOOGLE CLOUD METADATA ACCESS TOKEN (CACHED)
   ========================================================================== */
let cachedToken = null;
let cachedTokenExp = 0;

async function getGcpToken() {
  const now = Date.now();
  if (cachedToken && now < cachedTokenExp) return cachedToken;
  const res = await fetch(
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
    { headers: { 'Metadata-Flavor': 'Google' } }
  );
  if (!res.ok) {
    throw new Error(`METADATA_TOKEN_HTTP_${res.status}`);
  }
  const data = await res.json();
  cachedToken = data.access_token;
  cachedTokenExp = now + Math.max(60, (data.expires_in || 3600) - 300) * 1000;
  return cachedToken;
}

/* ==========================================================================
   FIRESTORE REST API v1 HELPERS (WITH ATOMIC TRANSACTIONS)
   ========================================================================== */
function toFsValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFsValue) } };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFsValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function toFsFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) fields[k] = toFsValue(v);
  }
  return fields;
}

function fromFsValue(v) {
  if (!v || typeof v !== 'object') return null;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return String(v.stringValue);
  if ('timestampValue' in v) return String(v.timestampValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFsValue);
  if ('mapValue' in v) return fromFsFields(v.mapValue.fields || {});
  return null;
}

function fromFsFields(fields) {
  const out = {};
  for (const [k, v] of Object.entries(fields || {})) {
    out[k] = fromFsValue(v);
  }
  return out;
}

function docName(col, id) {
  return `${FS_DB_PATH}/documents/${col}/${id}`;
}

async function fsFetch(urlPath, opts = {}) {
  const token = await getGcpToken();
  const res = await fetch(`${FS_BASE}${urlPath}`, {
    ...opts,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(opts.headers || {})
    }
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (_) {}
  return { ok: res.ok, status: res.status, data: json, raw: text };
}

async function fsGetDoc(col, id, transaction = null) {
  const qs = transaction ? `?transaction=${encodeURIComponent(transaction)}` : '';
  const r = await fsFetch(`/${col}/${encodeURIComponent(id)}${qs}`, { method: 'GET' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`FS_GET_${r.status}: ${r.raw}`);
  return fromFsFields(r.data.fields);
}

async function fsSetDoc(col, id, obj) {
  const r = await fsFetch(`/${col}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields: toFsFields(obj) })
  });
  if (!r.ok) throw new Error(`FS_SET_${r.status}: ${r.raw}`);
  return obj;
}

async function fsBeginTx() {
  const r = await fsFetch(':beginTransaction', {
    method: 'POST',
    body: JSON.stringify({ options: { readWrite: {} } })
  });
  if (!r.ok || !r.data?.transaction) throw new Error(`FS_TX_BEGIN_${r.status}: ${r.raw}`);
  return r.data.transaction;
}

async function fsCommitTx(transaction, writes) {
  const r = await fsFetch(':commit', {
    method: 'POST',
    body: JSON.stringify({ transaction, writes })
  });
  if (!r.ok) {
    const err = new Error(`FS_TX_COMMIT_${r.status}: ${r.raw}`);
    err.status = r.status;
    throw err;
  }
  return r.data;
}

async function fsRollbackTx(transaction) {
  await fsFetch(':rollback', {
    method: 'POST',
    body: JSON.stringify({ transaction })
  }).catch(() => {});
}

async function runFsTransaction(fn, maxAttempts = 3) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const tx = await fsBeginTx();
    const writes = [];
    const ctx = {
      get: (col, id) => fsGetDoc(col, id, tx),
      set: (col, id, obj) => {
        writes.push({
          update: {
            name: docName(col, id),
            fields: toFsFields(obj)
          }
        });
      }
    };
    try {
      const result = await fn(ctx);
      if (writes.length > 0) {
        await fsCommitTx(tx, writes);
      } else {
        await fsRollbackTx(tx);
      }
      return result;
    } catch (err) {
      await fsRollbackTx(tx);
      if ((err.status === 409 || err.status === 400) && attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 80 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
}

async function fsQueryUsedTickets() {
  const r = await fsFetch(':runQuery', {
    method: 'POST',
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'tickets' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'status' },
            op: 'EQUAL',
            value: { stringValue: 'used' }
          }
        },
        limit: 500
      }
    })
  });
  if (!r.ok || !Array.isArray(r.data)) return [];
  return r.data
    .filter((row) => row.document && row.document.fields)
    .map((row) => fromFsFields(row.document.fields));
}

async function fsListAllTickets(limit = 500) {
  const r = await fsFetch(':runQuery', {
    method: 'POST',
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'tickets' }],
        limit
      }
    })
  });
  if (!r.ok || !Array.isArray(r.data)) return [];
  return r.data
    .filter((row) => row.document && row.document.fields)
    .map((row) => fromFsFields(row.document.fields));
}

/* ==========================================================================
   STRIPE REST API v1 (ZERO DEPENDENCIES)
   ========================================================================== */
async function stripeRequest(method, apiPath, formParams = null) {
  if (!STRIPE_SECRET_KEY) throw new Error('STRIPE_NOT_CONFIGURED');
  const opts = {
    method,
    headers: {
      'Authorization': `Bearer ${STRIPE_SECRET_KEY}`
    }
  };
  if (formParams) {
    opts.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    opts.body = formParams.toString();
  }
  const res = await fetch(`https://api.stripe.com/v1${apiPath}`, opts);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `STRIPE_HTTP_${res.status}`);
  }
  return data;
}

function verifyStripeWebhookSig(rawBody, sigHeader) {
  if (!STRIPE_WEBHOOK_SECRET || !sigHeader) return false;
  const parts = {};
  for (const item of sigHeader.split(',')) {
    const [k, v] = item.split('=');
    if (k && v) parts[k.trim()] = v.trim();
  }
  if (!parts.t || !parts.v1) return false;
  const expected = crypto
    .createHmac('sha256', STRIPE_WEBHOOK_SECRET)
    .update(`${parts.t}.${rawBody}`)
    .digest('hex');
  const a = Buffer.from(parts.v1, 'hex');
  const b = Buffer.from(expected, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ==========================================================================
   FIREBASE AUTH RS256 JWT VERIFICATION (PURE node:crypto)
   ========================================================================== */
let certCache = { certs: null, exp: 0 };

async function getFirebaseCerts() {
  const now = Date.now();
  if (certCache.certs && now < certCache.exp) return certCache.certs;
  const res = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  if (!res.ok) throw new Error('FIREBASE_CERTS_FETCH_FAILED');
  const cc = res.headers.get('cache-control') || '';
  const m = cc.match(/max-age=(\d+)/i);
  const maxAgeSec = m ? Number(m[1]) : 3600;
  const certs = await res.json();
  certCache = { certs, exp: now + maxAgeSec * 1000 };
  return certs;
}

function base64UrlDecode(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(str.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

async function verifyFirebaseIdToken(idToken) {
  const parts = String(idToken || '').split('.');
  if (parts.length !== 3) throw new Error('INVALID_JWT_FORMAT');
  const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf8'));
  const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf8'));
  const signature = base64UrlDecode(parts[2]);

  if (header.alg !== 'RS256' || !header.kid) throw new Error('INVALID_JWT_ALG');
  const certs = await getFirebaseCerts();
  const pem = certs[header.kid];
  if (!pem) throw new Error('UNKNOWN_JWT_KID');

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${parts[0]}.${parts[1]}`);
  if (!verifier.verify(pem, signature)) throw new Error('INVALID_JWT_SIGNATURE');

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp <= nowSec) throw new Error('JWT_EXPIRED');
  if (payload.aud !== PROJECT_ID) throw new Error('JWT_BAD_AUD');
  if (payload.iss !== `https://securetoken.google.com/${PROJECT_ID}`) throw new Error('JWT_BAD_ISS');
  if (!payload.sub) throw new Error('JWT_NO_SUB');
  return payload;
}

/* ==========================================================================
   QR SIGNING & TICKET DOMAIN LOGIC
   ========================================================================== */
function signTicketCode(code) {
  const secret = TICKET_SIGNING_SECRET || 'fallback-dev-secret';
  return crypto
    .createHmac('sha256', secret)
    .update(`${EVENT_ID}:${code}`)
    .digest('hex')
    .slice(0, 10)
    .toUpperCase();
}

function buildSignedQrPayload(code) {
  return `MONO1|${code}|${signTicketCode(code)}`;
}

function parseAndVerifyQr(rawInput) {
  const input = String(rawInput || '').trim();
  if (!input) return { ok: false, reason: 'EMPTY' };

  if (input.startsWith('MONO1|')) {
    const parts = input.split('|');
    if (parts.length !== 3) return { ok: false, reason: 'MALFORMED' };
    const [, code, sig] = parts;
    const expected = signTicketCode(code);
    const a = Buffer.from(sig.toUpperCase());
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { ok: false, reason: 'INVALID_SIGNATURE' };
    }
    return { ok: true, code: code.toUpperCase(), signed: true };
  }

  const cleanCode = input.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (/^MNO1-[A-Z0-9]{8}$/.test(cleanCode)) {
    return { ok: true, code: cleanCode, signed: false };
  }
  return { ok: false, reason: 'UNRECOGNIZED' };
}

function generateTicketCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(8);
  let suffix = '';
  for (let i = 0; i < 8; i++) suffix += chars[bytes[i] % chars.length];
  return `MNO1-${suffix}`;
}

async function getEventState() {
  const doc = await fsGetDoc('events', EVENT_ID);
  if (!doc) {
    const initial = {
      eventId: EVENT_ID,
      title: EVENT_TITLE,
      venue: EVENT_VENUE,
      dateLabel: EVENT_DATE_LABEL,
      earlyBirdLimit: EARLY_BIRD_LIMIT,
      earlyBirdSold: 0,
      studentSold: 0,
      checkedIn: 0,
      createdAt: new Date().toISOString()
    };
    await fsSetDoc('events', EVENT_ID, initial);
    return initial;
  }
  return {
    earlyBirdLimit: Number(doc.earlyBirdLimit || EARLY_BIRD_LIMIT),
    earlyBirdSold: Number(doc.earlyBirdSold || 0),
    studentSold: Number(doc.studentSold || 0),
    checkedIn: Number(doc.checkedIn || 0)
  };
}

async function fulfillPaidSession(session) {
  if (!session || session.payment_status !== 'paid') {
    throw new Error('SESSION_NOT_PAID');
  }

  const sessionId = session.id;
  const meta = session.metadata || {};
  const holderName = (meta.buyerName || session.customer_details?.name || 'Guest').trim().slice(0, 60);
  const holderEmail = (meta.buyerEmail || session.customer_details?.email || '').trim().toLowerCase().slice(0, 120);
  const earlyQty = Math.max(0, Number(meta.earlyQty || 0));
  const studentQty = Math.max(0, Number(meta.studentQty || 0));
  const totalQty = Math.max(1, earlyQty + studentQty);
  const lang = meta.lang || 'de';

  const result = await runFsTransaction(async (tx) => {
    const existingOrder = await tx.get('orders', sessionId);
    if (existingOrder) {
      const tickets = [];
      for (const code of existingOrder.ticketCodes || []) {
        const t = await tx.get('tickets', code);
        if (t) tickets.push(t);
      }
      return { order: existingOrder, tickets };
    }

    const ev = (await tx.get('events', EVENT_ID)) || {};
    const prevEarly = Number(ev.earlyBirdSold || 0);
    const prevStudent = Number(ev.studentSold || 0);
    const prevCheckedIn = Number(ev.checkedIn || 0);

    const tickets = [];
    const ticketCodes = [];
    const nowIso = new Date().toISOString();

    for (let i = 0; i < totalQty; i++) {
      const isEarly = i < earlyQty;
      const code = generateTicketCode();
      const qrPayload = buildSignedQrPayload(code);
      const tDoc = {
        code,
        qrPayload,
        eventId: EVENT_ID,
        orderId: sessionId,
        holderName,
        holderEmail,
        tier: isEarly ? 'early_bird' : 'student',
        priceEur: isEarly ? EARLY_BIRD_CENTS / 100 : STUDENT_CENTS / 100,
        freeShotIncluded: true,
        status: 'valid',
        ticketIndex: i + 1,
        ticketTotal: totalQty,
        createdAt: nowIso,
        scannedAt: null,
        scannedBy: null
      };
      ticketCodes.push(code);
      tickets.push(tDoc);
      tx.set('tickets', code, tDoc);
    }

    const orderDoc = {
      orderId: sessionId,
      eventId: EVENT_ID,
      holderName,
      holderEmail,
      earlyQty,
      studentQty,
      totalQty,
      amountTotalEur: Number((session.amount_total || 0) / 100),
      currency: String(session.currency || 'eur').toUpperCase(),
      paymentStatus: session.payment_status,
      lang,
      ticketCodes,
      createdAt: nowIso
    };

    tx.set('orders', sessionId, orderDoc);
    tx.set('events', EVENT_ID, {
      eventId: EVENT_ID,
      title: EVENT_TITLE,
      venue: EVENT_VENUE,
      dateLabel: EVENT_DATE_LABEL,
      earlyBirdLimit: EARLY_BIRD_LIMIT,
      earlyBirdSold: prevEarly + earlyQty,
      studentSold: prevStudent + studentQty,
      checkedIn: prevCheckedIn,
      updatedAt: nowIso
    });

    return { order: orderDoc, tickets };
  });

  const emailResult = await ensureOrderEmailSent(result.order, result.tickets);

  return {
    paid: true,
    orderId: result.order.orderId,
    holderName: result.order.holderName,
    holderEmail: result.order.holderEmail,
    totalEur: result.order.amountTotalEur,
    totalQty: result.order.totalQty,
    emailSent: Boolean(emailResult.sent),
    tickets: result.tickets
  };
}

/* ==========================================================================
   RESEND TRANSACTIONAL QR TICKET EMAILS (ZERO DEPENDENCIES, IDEMPOTENT)
   ========================================================================== */
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const EMAIL_COPY = {
  de: {
    subject: (qty) => qty > 1
      ? `Deine ${qty} Tickets für mono01 studentenparty`
      : 'Dein Ticket für mono01 studentenparty',
    eyebrow: 'MONO × EINSB · GÖTTINGEN',
    headline: (qty) => qty > 1 ? 'Deine Tickets sind bereit.' : 'Dein Ticket ist bereit.',
    intro: (name) => `Hey ${name}, danke für deine Buchung! Zeig diesen QR-Code am Einlass vor — dein 1 Gratis-Shot wartet am Eingang auf dich.`,
    dateLabel: 'DATUM & ZEIT',
    dateVal: '30. Jan · 21:00 – 03:00',
    venueLabel: 'LOCATION',
    venueVal: 'einsB · Göttingen',
    perkLabel: 'INKLUSIVE',
    perkVal: '1 Shot am Einlass gratis',
    holderLabel: 'NAME',
    tierEarly: 'Early Bird · 7 €',
    tierStudent: 'Studierenden-Tarif · 8 €',
    ticketBadge: (idx, total) => total > 1 ? `TICKET ${idx} / ${total}` : 'EINLASSTICKET',
    warning: 'Einmalig gültiger QR-Code — bitte nicht öffentlich teilen. Nach dem ersten Scan am Einlass wird das Ticket entwertet.',
    footer: 'Bis bald auf dem Floor · monogoe.com'
  },
  tr: {
    subject: (qty) => qty > 1
      ? `mono01 studentenparty için ${qty} biletin hazır`
      : 'mono01 studentenparty biletin hazır',
    eyebrow: 'MONO × EINSB · GÖTTINGEN',
    headline: (qty) => qty > 1 ? 'Biletlerin hazır.' : 'Biletin hazır.',
    intro: (name) => `Selam ${name}, biletin onaylandı! Kapıda bu QR kodu göstermen yeterli — girişte 1 ücretsiz shot seni bekliyor.`,
    dateLabel: 'TARİH & SAAT',
    dateVal: '30 Ocak · 21:00 – 03:00',
    venueLabel: 'MEKAN',
    venueVal: 'einsB · Göttingen',
    perkLabel: 'İKRAM',
    perkVal: 'Girişte 1 shot ücretsiz',
    holderLabel: 'AD SOYAD',
    tierEarly: 'Early Bird · 7 €',
    tierStudent: 'Öğrenci Tarifesi · 8 €',
    ticketBadge: (idx, total) => total > 1 ? `BİLET ${idx} / ${total}` : 'GİRİŞ BİLETİ',
    warning: 'Bu QR kod tek kullanımlıktır — lütfen kimseyle paylaşma. Kapıda okutulduğu anda bilet kullanıldı olarak işaretlenir.',
    footer: 'Pistte görüşürüz · monogoe.com'
  },
  en: {
    subject: (qty) => qty > 1
      ? `Your ${qty} tickets for mono01 studentenparty`
      : 'Your ticket for mono01 studentenparty',
    eyebrow: 'MONO × EINSB · GÖTTINGEN',
    headline: (qty) => qty > 1 ? 'Your tickets are ready.' : 'Your ticket is ready.',
    intro: (name) => `Hey ${name}, thanks for booking! Just show this QR code at the door — your 1 free welcome shot is included at entry.`,
    dateLabel: 'DATE & TIME',
    dateVal: '30 Jan · 21:00 – 03:00',
    venueLabel: 'VENUE',
    venueVal: 'einsB · Göttingen',
    perkLabel: 'INCLUDED',
    perkVal: '1 free shot at entry',
    holderLabel: 'GUEST',
    tierEarly: 'Early Bird · €7',
    tierStudent: 'Student Ticket · €8',
    ticketBadge: (idx, total) => total > 1 ? `TICKET ${idx} / ${total}` : 'ENTRY PASS',
    warning: 'Single-use QR code — please do not share publicly. Once scanned at the door, the ticket cannot be reused.',
    footer: 'See you on the floor · monogoe.com'
  }
};

function buildTicketEmail(order, tickets) {
  const lang = 'en';
  const c = EMAIL_COPY.en;
  const attachments = [];
  const ticketCardsHtml = [];
  const textLines = [
    `${EVENT_TITLE} (${c.eyebrow})`,
    '',
    c.intro(order.holderName || 'Guest'),
    '',
    `${c.dateLabel}: ${c.dateVal}`,
    `${c.venueLabel}: ${c.venueVal}`,
    `${c.perkLabel}: ${c.perkVal}`,
    ''
  ];

  for (let i = 0; i < tickets.length; i++) {
    const t = tickets[i];
    const cid = `qr-${t.code}`;
    const pngBase64 = qrToPngBuffer(t.qrPayload, { scale: 10, quietZone: 4 }).toString('base64');
    attachments.push({
      filename: `mono01-${t.code}.png`,
      content: pngBase64,
      content_type: 'image/png',
      content_id: cid
    });

    const tierLabel = t.tier === 'early_bird' ? c.tierEarly : c.tierStudent;
    const badge = c.ticketBadge(t.ticketIndex || i + 1, t.ticketTotal || tickets.length);

    textLines.push(`${badge} — ${tierLabel} — Code: ${t.code}`);

    ticketCardsHtml.push(`
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0d1424;border:1px solid #24324d;border-radius:18px;margin-bottom:18px;overflow:hidden;">
        <tr>
          <td style="padding:20px 22px 14px 22px;border-bottom:1px dashed #253452;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;letter-spacing:0.14em;color:#42c8e8;font-weight:700;">
                  ${escapeHtml(badge)}
                </td>
                <td align="right" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;font-weight:700;color:#ffffff;">
                  ${escapeHtml(tierLabel)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:24px 22px 18px 22px;">
            <div style="display:inline-block;background:#ffffff;padding:14px;border-radius:14px;">
              <img src="cid:${escapeHtml(cid)}" width="210" height="210" alt="${escapeHtml(t.code)}" style="display:block;width:210px;height:210px;border:0;" />
            </div>
            <div style="margin-top:14px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:16px;letter-spacing:0.16em;color:#ffffff;font-weight:700;">
              ${escapeHtml(t.code)}
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:0 22px 20px 22px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#080d18;border-radius:12px;">
              <tr>
                <td style="padding:12px 14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
                  <div style="font-size:10px;letter-spacing:0.14em;color:#8fa3c7;text-transform:uppercase;">${escapeHtml(c.holderLabel)}</div>
                  <div style="font-size:14px;color:#ffffff;font-weight:600;margin-top:2px;">${escapeHtml(t.holderName)}</div>
                </td>
                <td align="right" style="padding:12px 14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
                  <div style="font-size:10px;letter-spacing:0.14em;color:#8fa3c7;text-transform:uppercase;">${escapeHtml(c.perkLabel)}</div>
                  <div style="font-size:13px;color:#42c8e8;font-weight:600;margin-top:2px;">${escapeHtml(c.perkVal)}</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    `);
  }

  textLines.push('', c.warning, '', c.footer);

  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(c.subject(tickets.length))}</title>
</head>
<body style="margin:0;padding:0;background:#050811;color:#f4f7ff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#050811;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;">
          <tr>
            <td style="padding:6px 4px 20px 4px;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;letter-spacing:0.2em;color:#42c8e8;font-weight:700;">
                ${escapeHtml(c.eyebrow)}
              </div>
              <h1 style="margin:10px 0 6px 0;font-size:28px;line-height:1.15;color:#ffffff;font-weight:800;letter-spacing:-0.02em;">
                ${escapeHtml(EVENT_TITLE)}
              </h1>
              <div style="font-size:17px;color:#e3ecff;font-weight:600;margin-bottom:10px;">
                ${escapeHtml(c.headline(tickets.length))}
              </div>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#a9b8d4;">
                ${escapeHtml(c.intro(order.holderName || 'Guest'))}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding-bottom:18px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0d1424;border:1px solid #1e2a42;border-radius:14px;">
                <tr>
                  <td width="50%" style="padding:14px 16px;border-right:1px solid #1e2a42;">
                    <div style="font-size:10px;letter-spacing:0.14em;color:#8fa3c7;">${escapeHtml(c.dateLabel)}</div>
                    <div style="font-size:14px;color:#ffffff;font-weight:700;margin-top:4px;">${escapeHtml(c.dateVal)}</div>
                  </td>
                  <td width="50%" style="padding:14px 16px;">
                    <div style="font-size:10px;letter-spacing:0.14em;color:#8fa3c7;">${escapeHtml(c.venueLabel)}</div>
                    <div style="font-size:14px;color:#ffffff;font-weight:700;margin-top:4px;">${escapeHtml(c.venueVal)}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td>
              ${ticketCardsHtml.join('\n')}
            </td>
          </tr>
          <tr>
            <td style="padding:6px 6px 18px 6px;font-size:12px;line-height:1.55;color:#8fa3c7;">
              ${escapeHtml(c.warning)}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:16px 6px 4px 6px;border-top:1px solid #182238;font-size:12px;color:#6c7fa3;">
              ${escapeHtml(c.footer)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    from: RESEND_FROM,
    to: [order.holderEmail],
    reply_to: RESEND_REPLY_TO,
    subject: c.subject(tickets.length),
    html,
    text: textLines.join('\n'),
    attachments
  };
}

async function sendResendEmail(payload, idempotencyKey = '') {
  if (!RESEND_API_KEY) throw new Error('RESEND_NOT_CONFIGURED');
  const headers = {
    'Authorization': `Bearer ${RESEND_API_KEY}`,
    'Content-Type': 'application/json'
  };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) {}
  if (!res.ok) {
    throw new Error(data?.message || data?.name || `RESEND_HTTP_${res.status}`);
  }
  return data;
}

async function ensureOrderEmailSent(order, tickets) {
  if (!RESEND_API_KEY || !order?.holderEmail || !Array.isArray(tickets) || !tickets.length) {
    return { sent: false, status: 'skipped' };
  }
  if (order.emailStatus === 'sent') {
    return { sent: true, status: 'sent', emailId: order.emailId || null };
  }

  try {
    const claim = await runFsTransaction(async (tx) => {
      const fresh = await tx.get('orders', order.orderId);
      if (!fresh) return { shouldSend: false, alreadySent: false };
      if (fresh.emailStatus === 'sent') return { shouldSend: false, alreadySent: true };

      if (fresh.emailStatus === 'sending' && fresh.emailAttemptAt) {
        const elapsedMs = Date.now() - Date.parse(fresh.emailAttemptAt);
        if (!Number.isNaN(elapsedMs) && elapsedMs < 60000) {
          return { shouldSend: false, alreadySent: false, inProgress: true };
        }
      }

      const nowIso = new Date().toISOString();
      tx.set('orders', order.orderId, {
        ...fresh,
        emailStatus: 'sending',
        emailAttemptAt: nowIso
      });
      return { shouldSend: true, orderDoc: fresh };
    });

    if (claim.alreadySent) return { sent: true, status: 'sent' };
    if (!claim.shouldSend) return { sent: false, status: 'in_progress' };

    const emailPayload = buildTicketEmail(claim.orderDoc || order, tickets);
    const resp = await sendResendEmail(emailPayload, `mono-order-${order.orderId}`);

    await runFsTransaction(async (tx) => {
      const fresh = await tx.get('orders', order.orderId);
      if (!fresh) return;
      tx.set('orders', order.orderId, {
        ...fresh,
        emailStatus: 'sent',
        emailId: resp?.id || null,
        emailSentAt: new Date().toISOString(),
        emailError: null
      });
    });

    console.log(`Ticket email sent via Resend (order=${order.orderId}, id=${resp?.id || 'ok'})`);
    return { sent: true, status: 'sent', emailId: resp?.id || null };
  } catch (err) {
    console.error(`Resend email failed for order ${order.orderId}:`, err.message);
    await runFsTransaction(async (tx) => {
      const fresh = await tx.get('orders', order.orderId);
      if (!fresh || fresh.emailStatus === 'sent') return;
      tx.set('orders', order.orderId, {
        ...fresh,
        emailStatus: 'failed',
        emailError: String(err.message || 'SEND_FAILED').slice(0, 240)
      });
    }).catch(() => {});
    return { sent: false, status: 'failed', error: err.message };
  }
}

async function getAllowedStaffEmails() {
  const doc = await fsGetDoc('config', 'staff');
  const extra = doc && Array.isArray(doc.emails) ? doc.emails : [];
  const set = new Set([OWNER_EMAIL, ...extra.map((e) => String(e).trim().toLowerCase()).filter(Boolean)]);
  return Array.from(set);
}

async function authenticateStaff(req) {
  const header = req.headers.authorization || '';
  const m = header.match(/^Bearer\s+(.+)$/i);
  if (!m) return { error: 'AUTH_REQUIRED', status: 401 };
  try {
    const payload = await verifyFirebaseIdToken(m[1]);
    const email = String(payload.email || '').toLowerCase();
    const allowed = await getAllowedStaffEmails();
    if (!email || !allowed.includes(email)) {
      return { error: 'FORBIDDEN_NOT_STAFF', status: 403, email };
    }
    return { user: { uid: payload.sub, email, isOwner: email === OWNER_EMAIL } };
  } catch (err) {
    return { error: 'INVALID_TOKEN', status: 401 };
  }
}

/* ==========================================================================
   HTTP SERVER & ROUTER
   ========================================================================== */
const ALLOWED_ORIGINS = new Set([
  'https://monogoe.com',
  'http://monogoe.com',
  'https://www.monogoe.com',
  'http://www.monogoe.com',
  'https://haydarsahin0.github.io'
]);

function setCors(req, res) {
  const origin = req.headers.origin || '';
  if (
    origin &&
    (ALLOWED_ORIGINS.has(origin) ||
      origin.endsWith('.run.app') ||
      origin.endsWith('.cloud.run') ||
      origin.startsWith('http://localhost') ||
      origin.startsWith('http://127.0.0.1'))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  setCors(req, res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    // 1. Health Check
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        service: 'monogoe-tickets-api',
        stripeConfigured: Boolean(STRIPE_SECRET_KEY),
        stripeMode: STRIPE_SECRET_KEY.startsWith('sk_live_')
          ? 'live'
          : (STRIPE_SECRET_KEY.startsWith('sk_test_') ? 'test' : 'unknown'),
        emailConfigured: Boolean(RESEND_API_KEY),
        emailFrom: RESEND_FROM
      });
    }

    // 2. Live Event State (30 Early Bird @ 7€ -> Student @ 8€)
    if (req.method === 'GET' && pathname === '/api/event') {
      const state = await getEventState();
      const earlyBirdRemaining = Math.max(0, state.earlyBirdLimit - state.earlyBirdSold);
      const activeTier = earlyBirdRemaining > 0 ? 'early_bird' : 'student';
      const activePriceEur = activeTier === 'early_bird' ? EARLY_BIRD_CENTS / 100 : STUDENT_CENTS / 100;

      return sendJson(res, 200, {
        eventId: EVENT_ID,
        title: EVENT_TITLE,
        venue: EVENT_VENUE,
        dateLabel: EVENT_DATE_LABEL,
        earlyBirdLimit: state.earlyBirdLimit,
        earlyBirdSold: state.earlyBirdSold,
        earlyBirdRemaining,
        studentSold: state.studentSold,
        activeTier,
        activePriceEur,
        earlyBirdPriceEur: EARLY_BIRD_CENTS / 100,
        studentPriceEur: STUDENT_CENTS / 100,
        stripeMode: STRIPE_SECRET_KEY.startsWith('sk_live_') ? 'live' : 'test'
      });
    }

    // 3. Create Real Stripe Checkout Session
    if (req.method === 'POST' && pathname === '/api/checkout') {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const name = String(body.name || '').trim().slice(0, 60);
      const email = String(body.email || '').trim().toLowerCase().slice(0, 120);
      const qty = Math.min(MAX_QTY_PER_ORDER, Math.max(1, parseInt(body.qty, 10) || 1));
      const lang = ['en', 'de', 'tr'].includes(body.lang) ? body.lang : 'de';

      if (!name || !email || !email.includes('@')) {
        return sendJson(res, 400, { error: 'INVALID_BUYER_DETAILS' });
      }

      const state = await getEventState();
      const earlyRemaining = Math.max(0, state.earlyBirdLimit - state.earlyBirdSold);
      const earlyQty = Math.min(qty, earlyRemaining);
      const studentQty = qty - earlyQty;

      const originHeader = req.headers.origin || '';
      let returnBase = FRONTEND_URL;
      if (originHeader === 'https://haydarsahin0.github.io') {
        returnBase = 'https://haydarsahin0.github.io/mono';
      } else if (ALLOWED_ORIGINS.has(originHeader)) {
        returnBase = originHeader;
      }

      const params = new URLSearchParams();
      params.set('mode', 'payment');
      params.set('customer_email', email);
      params.set('locale', lang === 'tr' ? 'tr' : (lang === 'en' ? 'en' : 'de'));
      params.set('success_url', `${returnBase}/?session_id={CHECKOUT_SESSION_ID}`);
      params.set('cancel_url', `${returnBase}/?canceled=1#event`);
      params.set('metadata[eventId]', EVENT_ID);
      params.set('metadata[buyerName]', name);
      params.set('metadata[buyerEmail]', email);
      params.set('metadata[earlyQty]', String(earlyQty));
      params.set('metadata[studentQty]', String(studentQty));
      params.set('metadata[lang]', lang);

      let idx = 0;
      if (earlyQty > 0) {
        params.set(`line_items[${idx}][quantity]`, String(earlyQty));
        params.set(`line_items[${idx}][price_data][currency]`, 'eur');
        params.set(`line_items[${idx}][price_data][unit_amount]`, String(EARLY_BIRD_CENTS));
        params.set(`line_items[${idx}][price_data][product_data][name]`, `${EVENT_TITLE} — Early Bird`);
        params.set(`line_items[${idx}][price_data][product_data][description]`, `${EVENT_VENUE} · ${EVENT_DATE_LABEL} · 1 Free Shot`);
        idx++;
      }
      if (studentQty > 0) {
        params.set(`line_items[${idx}][quantity]`, String(studentQty));
        params.set(`line_items[${idx}][price_data][currency]`, 'eur');
        params.set(`line_items[${idx}][price_data][unit_amount]`, String(STUDENT_CENTS));
        params.set(`line_items[${idx}][price_data][product_data][name]`, `${EVENT_TITLE} — Student Ticket`);
        params.set(`line_items[${idx}][price_data][product_data][description]`, `${EVENT_VENUE} · ${EVENT_DATE_LABEL} · 1 Free Shot`);
      }

      const session = await stripeRequest('POST', '/checkout/sessions', params);
      return sendJson(res, 200, {
        url: session.url,
        sessionId: session.id,
        earlyQty,
        studentQty
      });
    }

    // 4. Verify Paid Order & Return Real Single-Use Signed QR Ticket(s)
    if (req.method === 'GET' && pathname === '/api/order') {
      const sessionId = String(url.searchParams.get('session_id') || '').trim();
      if (!sessionId || !sessionId.startsWith('cs_')) {
        return sendJson(res, 400, { error: 'INVALID_SESSION_ID' });
      }
      const session = await stripeRequest('GET', `/checkout/sessions/${encodeURIComponent(sessionId)}`);
      if (session.metadata?.eventId !== EVENT_ID) {
        return sendJson(res, 404, { error: 'ORDER_NOT_FOR_THIS_EVENT' });
      }
      if (session.payment_status !== 'paid') {
        return sendJson(res, 200, { paid: false, status: session.payment_status });
      }
      const fulfilled = await fulfillPaidSession(session);
      return sendJson(res, 200, fulfilled);
    }

    // 5. Stripe Webhook (for background fulfillment even if buyer closes tab)
    if (req.method === 'POST' && pathname === '/api/webhook') {
      const raw = await readBody(req);
      let event;
      if (STRIPE_WEBHOOK_SECRET) {
        if (!verifyStripeWebhookSig(raw, req.headers['stripe-signature'])) {
          return sendJson(res, 400, { error: 'BAD_SIGNATURE' });
        }
        event = JSON.parse(raw);
      } else {
        const parsed = JSON.parse(raw || '{}');
        if (!parsed.id) return sendJson(res, 400, { error: 'INVALID_EVENT' });
        event = await stripeRequest('GET', `/events/${encodeURIComponent(parsed.id)}`);
      }
      if (event.type === 'checkout.session.completed' && event.data?.object?.id) {
        const fresh = await stripeRequest('GET', `/checkout/sessions/${encodeURIComponent(event.data.object.id)}`);
        if (fresh.payment_status === 'paid' && fresh.metadata?.eventId === EVENT_ID) {
          await fulfillPaidSession(fresh);
        }
      }
      return sendJson(res, 200, { received: true });
    }

    // 6. Scanner Public Firebase Auth Config
    if (req.method === 'GET' && pathname === '/api/scanner/config') {
      if (!firebaseWebConfig) return sendJson(res, 500, { error: 'FIREBASE_CONFIG_MISSING' });
      return sendJson(res, 200, {
        apiKey: firebaseWebConfig.apiKey,
        authDomain: firebaseWebConfig.authDomain,
        projectId: firebaseWebConfig.projectId,
        appId: firebaseWebConfig.appId
      });
    }

    // 7. Scanner Stats (Staff Auth Required)
    if (req.method === 'GET' && pathname === '/api/scanner/stats') {
      const authRes = await authenticateStaff(req);
      if (authRes.error) return sendJson(res, authRes.status, { error: authRes.error });

      const state = await getEventState();
      const staffEmails = await getAllowedStaffEmails();
      const usedTickets = await fsQueryUsedTickets();
      const recentScans = usedTickets
        .sort((a, b) => String(b.scannedAt || '').localeCompare(String(a.scannedAt || '')))
        .slice(0, 12)
        .map((t) => ({
          code: t.code,
          holderName: t.holderName,
          tier: t.tier,
          scannedAt: t.scannedAt,
          scannedBy: t.scannedBy
        }));

      return sendJson(res, 200, {
        eventId: EVENT_ID,
        title: EVENT_TITLE,
        venue: EVENT_VENUE,
        earlyBirdLimit: state.earlyBirdLimit,
        earlyBirdSold: state.earlyBirdSold,
        earlyBirdRemaining: Math.max(0, state.earlyBirdLimit - state.earlyBirdSold),
        studentSold: state.studentSold,
        totalSold: state.earlyBirdSold + state.studentSold,
        checkedIn: state.checkedIn,
        isOwner: authRes.user.isOwner,
        currentUser: authRes.user.email,
        staffEmails,
        recentScans
      });
    }

    // 8. Scanner Single-Use Ticket Verify (Staff Auth Required, Atomic TX)
    if (req.method === 'POST' && pathname === '/api/scanner/verify') {
      const authRes = await authenticateStaff(req);
      if (authRes.error) return sendJson(res, authRes.status, { error: authRes.error });

      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const parsed = parseAndVerifyQr(body.qrPayload || body.code || '');
      if (!parsed.ok) {
        return sendJson(res, 200, { result: 'INVALID', reason: parsed.reason });
      }

      const outcome = await runFsTransaction(async (tx) => {
        const ticket = await tx.get('tickets', parsed.code);
        if (!ticket) return { result: 'INVALID', reason: 'NOT_FOUND' };

        if (ticket.status === 'used') {
          return { result: 'ALREADY_USED', ticket };
        }

        const scannedAt = new Date().toISOString();
        const ev = (await tx.get('events', EVENT_ID)) || {};
        const updatedTicket = {
          ...ticket,
          status: 'used',
          scannedAt,
          scannedBy: authRes.user.email
        };

        tx.set('tickets', parsed.code, updatedTicket);
        tx.set('events', EVENT_ID, {
          eventId: EVENT_ID,
          title: EVENT_TITLE,
          venue: EVENT_VENUE,
          dateLabel: EVENT_DATE_LABEL,
          earlyBirdLimit: Number(ev.earlyBirdLimit || EARLY_BIRD_LIMIT),
          earlyBirdSold: Number(ev.earlyBirdSold || 0),
          studentSold: Number(ev.studentSold || 0),
          checkedIn: Number(ev.checkedIn || 0) + 1,
          updatedAt: scannedAt
        });

        return { result: 'VALID', ticket: updatedTicket };
      });

      return sendJson(res, 200, outcome);
    }

    // 9. Owner Staff Manager
    if (req.method === 'POST' && pathname === '/api/scanner/staff') {
      const authRes = await authenticateStaff(req);
      if (authRes.error) return sendJson(res, authRes.status, { error: authRes.error });
      if (!authRes.user.isOwner) return sendJson(res, 403, { error: 'OWNER_ONLY' });

      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const email = String(body.email || '').trim().toLowerCase();
      const action = body.action === 'remove' ? 'remove' : 'add';
      if (!email || !email.includes('@')) return sendJson(res, 400, { error: 'INVALID_EMAIL' });

      const current = await getAllowedStaffEmails();
      let updated = current.filter((e) => e !== OWNER_EMAIL);
      if (action === 'add' && !updated.includes(email) && email !== OWNER_EMAIL) {
        updated.push(email);
      } else if (action === 'remove') {
        updated = updated.filter((e) => e !== email);
      }
      await fsSetDoc('config', 'staff', { emails: updated, updatedAt: new Date().toISOString() });
      return sendJson(res, 200, { staffEmails: [OWNER_EMAIL, ...updated] });
    }

    // 9b. Door Staff Guest Search (Name / Email / Code)
    if (req.method === 'GET' && pathname === '/api/scanner/search') {
      const authRes = await authenticateStaff(req);
      if (authRes.error) return sendJson(res, authRes.status, { error: authRes.error });

      const q = String(url.searchParams.get('q') || '').trim().toLowerCase();
      if (q.length < 2) return sendJson(res, 200, { results: [] });

      const allTickets = await fsListAllTickets(500);
      const matches = allTickets
        .filter((t) =>
          String(t.holderName || '').toLowerCase().includes(q) ||
          String(t.holderEmail || '').toLowerCase().includes(q) ||
          String(t.code || '').toLowerCase().includes(q)
        )
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'valid' ? -1 : 1;
          return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        })
        .slice(0, 20)
        .map((t) => ({
          code: t.code,
          holderName: t.holderName,
          holderEmail: t.holderEmail,
          tier: t.tier,
          status: t.status,
          ticketIndex: t.ticketIndex,
          ticketTotal: t.ticketTotal,
          scannedAt: t.scannedAt || null
        }));

      return sendJson(res, 200, { results: matches });
    }

    // 9c. Door Staff Resend QR Ticket Email (supports fixing typo in email)
    if (req.method === 'POST' && pathname === '/api/scanner/resend') {
      const authRes = await authenticateStaff(req);
      if (authRes.error) return sendJson(res, authRes.status, { error: authRes.error });

      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const code = String(body.code || '').trim().toUpperCase();
      const overrideEmail = String(body.toEmail || '').trim().toLowerCase();
      if (!code) return sendJson(res, 400, { error: 'MISSING_CODE' });

      const ticket = await fsGetDoc('tickets', code);
      if (!ticket) return sendJson(res, 404, { error: 'TICKET_NOT_FOUND' });

      const targetEmail = (overrideEmail && overrideEmail.includes('@'))
        ? overrideEmail
        : String(ticket.holderEmail || '').trim().toLowerCase();
      if (!targetEmail || !targetEmail.includes('@')) {
        return sendJson(res, 400, { error: 'INVALID_EMAIL' });
      }

      const payload = buildTicketEmail(
        { orderId: ticket.orderId || code, holderName: ticket.holderName, holderEmail: targetEmail, lang: 'en' },
        [ticket]
      );
      const resp = await sendResendEmail(payload);
      return sendJson(res, 200, { ok: true, sentTo: targetEmail, emailId: resp?.id || null });
    }

    // 10. Door QR Scanner Web App
    if (req.method === 'GET' && (pathname === '/' || pathname === '/scanner' || pathname === '/scanner/')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(SCANNER_HTML);
      return;
    }

    return sendJson(res, 404, { error: 'NOT_FOUND' });
  } catch (err) {
    console.error(`Error on ${req.method} ${pathname}:`, err);
    return sendJson(res, 500, { error: 'INTERNAL_ERROR', detail: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`MONO Tickets API listening on :${PORT} (project=${PROJECT_ID}, db=${DATABASE_ID})`);
});
