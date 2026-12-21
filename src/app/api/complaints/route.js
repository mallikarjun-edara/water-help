import { NextResponse } from 'next/server';
import { getDataBackend, getServerSupabase } from '@/lib/server-data';
import { createComplaint } from '@/lib/mock-db';

export const dynamic = 'force-dynamic';

// Public endpoint: a distributor raises a complaint (contact details optional
// but recommended so the factory can follow up).
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const message = String(body.message || '').trim();
  const contactName = String(body.name || '').trim();
  const contactNumber = String(body.contact || '').replace(/\D/g, '');

  if (!message) {
    return NextResponse.json({ error: 'Please describe the issue.' }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json(
      { error: 'Please keep the complaint under 2000 characters.' },
      { status: 400 }
    );
  }
  if (contactNumber && !/^[6-9]\d{9}$/.test(contactNumber)) {
    return NextResponse.json(
      { error: 'Enter a valid 10-digit mobile number, or leave it empty.' },
      { status: 400 }
    );
  }

  const record = {
    message,
    contact_name: contactName || null,
    contact_number: contactNumber || null,
  };

  try {
    if (getDataBackend() === 'supabase') {
      const sb = getServerSupabase();
      const { error } = await sb.from('complaints').insert([record]);
      if (error) throw new Error(error.message);
    } else {
      createComplaint(record);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not submit the complaint. Please try again.' },
      { status: 500 }
    );
  }
}
