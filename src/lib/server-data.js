import { createClient } from '@supabase/supabase-js';

// Server-side data backend selector.
//
// mock     -> no Supabase env vars: an in-memory store seeds the app with
//             sample data so the whole flow can be demoed locally.
// supabase -> NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY are set:
//             all API routes talk to the real database. Inserts go out with
//             the anon key (allowed by the public insert RLS policies); the
//             admin routes automatically escalate to SUPABASE_SERVICE_ROLE_KEY
//             when provided, so RLS can stay strict for anonymous users.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function getDataBackend() {
  return url && anonKey ? 'supabase' : 'mock';
}

let serverClient = null;

export function getServerSupabase() {
  if (!url) return null;
  const key = serviceKey || anonKey;
  if (!key) return null;
  if (!serverClient) {
    serverClient = createClient(url, key, {
      auth: { persistSession: false },
    });
  }
  return serverClient;
}

export function isServiceRole() {
  return Boolean(url && serviceKey);
}
