import crypto from 'crypto';
import { cookies } from 'next/headers';

// Server-side admin authentication.
//
// The old dashboard compared the PIN inside the client bundle — anyone could
// read it from the JS source, and "logout" was just React state. Now:
//   - The PIN is only ever checked here, on the server (ADMIN_PIN env var).
//   - A successful login sets an HttpOnly, HMAC-signed session cookie that
//     the /api/admin/* routes verify on every request.
//   - The browser never sees anything it could forge.

export const SESSION_COOKIE = 'sunrich_admin_session';

const ADMIN_PIN = process.env.ADMIN_PIN || '2756';
const SECRET =
  process.env.ADMIN_SESSION_SECRET || 'sunrich-dev-secret-change-me';
const TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

export function verifyPin(input) {
  // Hash both sides so timingSafeEqual always gets equal-length buffers.
  return crypto.timingSafeEqual(sha256(input), sha256(ADMIN_PIN));
}

function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
}

export function createSessionToken() {
  const expiresAt = Date.now() + TTL_MS;
  return `${expiresAt}.${sign(String(expiresAt))}`;
}

export function verifySessionToken(token) {
  if (!token) return false;
  const [expiresAt, signature] = String(token).split('.');
  if (!expiresAt || !signature) return false;
  if (sign(expiresAt) !== signature) return false;
  return Number(expiresAt) > Date.now();
}

export async function isAdminRequest() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  maxAge: TTL_MS / 1000,
  secure: process.env.NODE_ENV === 'production',
};
