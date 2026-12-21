import { createClient } from '@supabase/supabase-js';

// Guarded Supabase client factory for browser use.
// - Never crashes at import time when the env vars are missing (the old
//   version called createClient(undefined, undefined) and blew up the app).
// - Nothing in the app currently needs direct browser access; all reads and
//   writes go through /api routes, which is what makes proper auth possible.
//   Kept here for future features (e.g. realtime in the browser, storage).

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let client = null;

export function getSupabase() {
  if (!isSupabaseConfigured) {
    console.warn("Supabase is not configured. Running in demo mode.");
    return null;
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}
