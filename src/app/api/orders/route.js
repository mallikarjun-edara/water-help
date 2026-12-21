import { NextResponse } from 'next/server';
import { getDataBackend, getServerSupabase } from '@/lib/server-data';
import { createOrder } from '@/lib/mock-db';
import { VALID_SIZES } from '@/lib/products';
import { DEFAULT_STATUS } from '@/lib/order-status';

export const dynamic = 'force-dynamic';

// Public endpoint: a distributor submits a quote request.
// The server recomputes the total and sanitizes every field — client input
// is never trusted, even though the checkout form validates it too.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const name = String(body.name || '').trim();
  const contact = String(body.contact || '').replace(/\D/g, '');
  const email = String(body.email || '').trim();
  const district = String(body.district || '').trim();
  const town = String(body.town || '').trim();
  const landmark = String(body.landmark || '').trim();

  if (!name) {
    return NextResponse.json({ error: 'Name / shop name is required.' }, { status: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(contact)) {
    return NextResponse.json(
      { error: 'A valid 10-digit Indian mobile number is required.' },
      { status: 400 }
    );
  }
  if (!district || !town) {
    return NextResponse.json({ error: 'District and town are required.' }, { status: 400 });
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
  }

  const summary = {};
  let total = 0;
  for (const [id, qty] of Object.entries(body.order_summary || {})) {
    const n = Math.floor(Number(qty));
    if (VALID_SIZES.includes(id) && Number.isFinite(n) && n > 0) {
      summary[id] = n;
      total += n;
    }
  }
  if (total === 0) {
    return NextResponse.json({ error: 'The order list is empty.' }, { status: 400 });
  }

  const fullLocation = `${district}, ${town}${landmark ? ` (${landmark})` : ''}`;
  const record = {
    customer_name: name,
    contact_number: contact,
    email: email || null,
    delivery_location: fullLocation,
    order_summary: summary,
    total_quantity: total,
    status: DEFAULT_STATUS,
  };

  try {
    if (getDataBackend() === 'supabase') {
      const sb = getServerSupabase();
      const { error } = await sb.from('orders').insert([record]);
      if (error) throw new Error(error.message);
    } else {
      createOrder(record);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not save the order. Please try again.' },
      { status: 500 }
    );
  }
}
