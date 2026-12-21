import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-auth';
import { getDataBackend, getServerSupabase } from '@/lib/server-data';
import { listOrders, updateOrderStatus } from '@/lib/mock-db';
import { isValidStatus } from '@/lib/order-status';

export const dynamic = 'force-dynamic';

// Admin-only: list recent orders. Requires a valid admin session cookie.
export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    if (getDataBackend() === 'supabase') {
      const sb = getServerSupabase();
      const { data, error } = await sb
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return NextResponse.json({ mode: 'supabase', orders: data || [] });
    }
    return NextResponse.json({ mode: 'mock', orders: listOrders() });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not load orders. Please try again.' },
      { status: 500 }
    );
  }
}

// Admin-only: move an order along its lifecycle
// (Quote Requested -> Contacted -> Confirmed -> Delivered / Cancelled).
export async function PATCH(request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const id = Number(body.id);
  const status = String(body.status || '');
  if (!Number.isFinite(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid order id.' }, { status: 400 });
  }
  if (!isValidStatus(status)) {
    return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  }

  try {
    if (getDataBackend() === 'supabase') {
      const sb = getServerSupabase();
      const { error } = await sb.from('orders').update({ status }).eq('id', id);
      if (error) throw new Error(error.message);
    } else {
      const updated = updateOrderStatus(id, status);
      if (!updated) {
        return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      }
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: 'Could not update the order. Please try again.' },
      { status: 500 }
    );
  }
}
