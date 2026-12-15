import "server-only";
import type { AuthDriver, Repo } from "./repo";
import { localRepo } from "./local/repo";
import { localAuth } from "./local/auth";
import { supabaseRepo } from "./supabase/repo";
import { supabaseAuth } from "./supabase/auth";

/**
 * Picks the data driver. With NEXT_PUBLIC_SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY set, everything uses Supabase; otherwise the
 * local JSON store in .data/ is used. Neither driver touches the network or
 * disk until it's called, so importing both is cheap.
 */
export const usingSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export const db: Repo = usingSupabase ? supabaseRepo : localRepo;
export const auth: AuthDriver = usingSupabase ? supabaseAuth : localAuth;

export type { Repo, AuthDriver, ProductInput, FinalizeResult } from "./repo";
