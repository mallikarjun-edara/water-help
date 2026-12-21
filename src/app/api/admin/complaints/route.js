import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { getDataBackend, getServerSupabase } from '@/lib/server-data';
import { listComplaints } from '@/lib/mock-db';

export const dynamic = 'force-dynamic';

// Admin-only: list complaints so the factory can actually see and follow up
// on them (in the old version complaints were written to the database but
// nobody ever read them back).
export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    if (getDataBackend() === 'supabase') {
      const sb = getServerSupabase();
      const { data, error } = await sb
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return NextResponse.json({ complaints: data || [] });
    }
    return NextResponse.json({ complaints: listComplaints() });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not load complaints. Please try again.' },
      { status: 500 }
    );
  }
}
