import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { getDataBackend } from '@/lib/server-data';

export const dynamic = 'force-dynamic';

// Used by the admin page on load to restore an existing session
// (and to know whether to show the demo-mode badge).
export async function GET() {
  return NextResponse.json({
    authenticated: await isAdminRequest(),
    mode: getDataBackend(),
  });
}
