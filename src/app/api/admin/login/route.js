import { NextResponse } from 'next/server';
import {
  verifyPin,
  createSessionToken,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

// Admin login: the PIN is verified here, on the server. On success the client
// gets an HttpOnly signed session cookie — the PIN itself is never stored in
// the browser and never ships in the client bundle.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const pin = String(body.pin || '').replace(/\D/g, '');
  if (pin.length !== 4) {
    return NextResponse.json({ error: 'Invalid PIN.' }, { status: 401 });
  }

  // Constant-ish delay to blunt brute-force attempts.
  await new Promise((resolve) => setTimeout(resolve, 400));

  if (!verifyPin(pin)) {
    return NextResponse.json({ error: 'Invalid PIN.' }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, createSessionToken(), SESSION_COOKIE_OPTIONS);
  return response;
}
