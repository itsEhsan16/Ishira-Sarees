import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type User } from "@supabase/supabase-js";
import type { AuthDriver } from "../repo";
import type { Customer } from "../types";
import { supabaseRepo } from "./repo";
import { admin, check } from "./client";

/*
 * Accounts with Supabase Auth. The session lives in Supabase's own cookies
 * (sb-<project>-auth-token), read and refreshed through @supabase/ssr.
 * Profile data sits in the customers table, keyed by the auth user id.
 */

const lc = (s: string) => s.trim().toLowerCase();

/** Admins: emails listed in ADMIN_EMAIL (comma separated), or is_admin in the table. */
const adminEmails = () =>
  (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map(lc)
    .filter(Boolean);

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** A client acting as the signed-in visitor, using their cookies. */
async function userClient() {
  const jar = await cookies();
  return createServerClient(url(), anonKey(), {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Components can't set cookies; the next action or route will.
        }
      },
    },
  });
}

/** A client with no cookies, only to check a password. */
const plainClient = () => createClient(url(), anonKey(), { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });

const withAdmin = (c: Customer): Customer => ({ ...c, isAdmin: c.isAdmin || adminEmails().includes(lc(c.email)) });

/** Loads the customers row for an auth user, making it the first time. */
async function customerFor(user: User, extra?: { newsletter?: boolean }): Promise<Customer> {
  const found = await supabaseRepo.customers.get(user.id);
  if (found) return withAdmin(found);
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const row = {
    id: user.id,
    email: lc(user.email ?? ""),
    first_name: typeof meta.first_name === "string" ? meta.first_name : "",
    last_name: typeof meta.last_name === "string" ? meta.last_name : "",
    newsletter: extra?.newsletter ?? meta.newsletter === true,
  };
  check(await admin().from("customers").upsert(row, { onConflict: "id", ignoreDuplicates: true }), "Saving customer");
  const created = await supabaseRepo.customers.get(user.id);
  if (!created) throw new Error("Customer not found");
  return withAdmin(created);
}

export const supabaseAuth: AuthDriver = {
  async currentUser() {
    if (!url() || !anonKey()) return null;
    const sb = await userClient();
    const { data, error } = await sb.auth.getUser();
    if (error || !data.user) return null;
    return customerFor(data.user);
  },

  async signUp({ email, password, firstName, lastName, newsletter }) {
    const sb = await userClient();
    const { data, error } = await sb.auth.signUp({
      email: lc(email),
      password,
      options: { data: { first_name: firstName.trim(), last_name: lastName.trim(), newsletter } },
    });
    const exists = "There's already an account with this email. Try signing in.";
    if (error) {
      if (error.code === "user_already_exists" || /already registered/i.test(error.message)) return { ok: false, error: exists };
      if (error.code === "weak_password") return { ok: false, error: "Choose a stronger password." };
      return { ok: false, error: "We couldn't create your account. Please try again." };
    }
    // with email confirmation on, Supabase hides taken emails behind a user with no identities
    if (!data.user || data.user.identities?.length === 0) return { ok: false, error: exists };
    const customer = await customerFor(data.user, { newsletter });
    return { ok: true, customer, needsConfirmation: !data.session };
  },

  async signIn(email, password) {
    const sb = await userClient();
    const { data, error } = await sb.auth.signInWithPassword({ email: lc(email), password });
    if (error?.code === "email_not_confirmed") return { ok: false, error: "Please confirm your email first, then sign in." };
    if (error || !data.user) return { ok: false, error: "That email and password don't match." };
    return { ok: true, customer: await customerFor(data.user) };
  },

  async signOut() {
    const sb = await userClient();
    await sb.auth.signOut();
  },

  async requestReset(email, origin) {
    const sb = await userClient();
    // Supabase sends the email itself; errors are ignored so nobody can test which emails exist
    await sb.auth.resetPasswordForEmail(lc(email), { redirectTo: `${origin}/account/reset-password` });
    return { link: null };
  },

  async resetPassword(token, password) {
    const sb = await userClient();
    // the link brings either a PKCE code or a token hash (custom email template)
    let { error } = await sb.auth.exchangeCodeForSession(token);
    if (error) ({ error } = await sb.auth.verifyOtp({ type: "recovery", token_hash: token }));
    if (error) return { ok: false, error: "This reset link has expired. Ask for a new one." };
    const res = await sb.auth.updateUser({ password });
    if (res.error) {
      if (res.error.code === "same_password") return { ok: false, error: "Choose a password you haven't used here before." };
      if (res.error.code === "weak_password") return { ok: false, error: "Choose a stronger password." };
      return { ok: false, error: "We couldn't change your password. Ask for a new link." };
    }
    // sign out everywhere else
    await sb.auth.signOut({ scope: "others" });
    return { ok: true };
  },

  async changePassword(customerId, current, next) {
    const c = await supabaseRepo.customers.get(customerId);
    if (!c) return { ok: false, error: "Your current password isn't right." };
    const probe = plainClient();
    const { error } = await probe.auth.signInWithPassword({ email: c.email, password: current });
    if (error) return { ok: false, error: "Your current password isn't right." };
    // drop the session made just for the check
    await probe.auth.signOut({ scope: "local" });
    const res = await admin().auth.admin.updateUserById(customerId, { password: next });
    if (res.error) {
      if (res.error.code === "weak_password") return { ok: false, error: "Choose a stronger password." };
      return { ok: false, error: "We couldn't change your password. Please try again." };
    }
    return { ok: true };
  },
};
