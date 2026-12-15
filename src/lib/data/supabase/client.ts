import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/*
 * The server's Supabase client. It uses the service-role key, so it skips
 * row level security: only server code may import it, never the browser.
 * One client per process (kept on globalThis so hot reloads share it).
 */

const g = globalThis as unknown as { __ishiraSupabase?: SupabaseClient };

export function admin(): SupabaseClient {
  if (g.__ishiraSupabase) return g.__ishiraSupabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not set up: add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  g.__ishiraSupabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return g.__ishiraSupabase;
}

/** Throws a plain Error for a failed query, so callers see one kind of error. */
export function check<T>(res: { data: T; error: { message: string; code?: string } | null }, what: string): T {
  if (res.error) throw Object.assign(new Error(`${what}: ${res.error.message}`), { code: res.error.code });
  return res.data;
}

/** Postgres "unique_violation" */
export const UNIQUE = "23505";
