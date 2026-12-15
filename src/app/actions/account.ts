"use server";

import { z } from "zod";
import { auth, db } from "@/lib/data";
import { getUser, safeNext } from "@/lib/auth";
import { email, emirate, fieldErrors, optionalPhone } from "@/lib/schemas";
import { allow, TOO_MANY } from "@/lib/rate-limit";
import { siteOrigin } from "@/lib/site";
import { sendEmail } from "@/lib/email";
import { newsletterWelcome, passwordReset, welcome } from "@/lib/email/templates";

export type FormState = { ok?: boolean; error?: string; fields?: Record<string, string>; next?: string; message?: string } | null;

const password = z.string().min(8, "Use at least 8 characters.").max(128);
const name = z.string().trim().min(1, "Required.").max(60);
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function signIn(_: FormState, f: FormData): Promise<FormState> {
  if (!(await allow("sign-in", 10, 10 * 60_000))) return { error: TOO_MANY };
  const parsed = z.object({ email, password: z.string().min(1, "Enter your password.") }).safeParse({ email: str(f, "email"), password: str(f, "password") });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const r = await auth.signIn(parsed.data.email, parsed.data.password);
  if (!r.ok) return { error: r.error };
  return { ok: true, next: safeNext(str(f, "next"), r.customer.isAdmin ? "/admin" : "/account") };
}

export async function signUp(_: FormState, f: FormData): Promise<FormState> {
  if (!(await allow("sign-up", 5, 10 * 60_000))) return { error: TOO_MANY };
  if (str(f, "company")) return { ok: true, next: "/account" }; // honeypot
  const parsed = z
    .object({ firstName: name, lastName: name, email, password, newsletter: z.boolean() })
    .safeParse({ firstName: str(f, "firstName"), lastName: str(f, "lastName"), email: str(f, "email"), password: str(f, "password"), newsletter: f.get("newsletter") === "on" });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const v = parsed.data;
  const r = await auth.signUp(v);
  if (!r.ok) return { error: r.error, fields: { email: r.error } };
  // orders placed as a guest with this email now show in the account
  await db.orders.attachGuestOrders(r.customer.id, r.customer.email);
  const origin = await siteOrigin();
  await sendEmail({ to: r.customer.email, ...welcome(r.customer.firstName, origin), kind: "welcome" });
  if (v.newsletter && (await db.subscribers.add(r.customer.email, "register"))) {
    await sendEmail({ to: r.customer.email, ...newsletterWelcome(origin), kind: "newsletter-welcome" });
  }
  if (r.needsConfirmation) return { ok: true, message: "Check your email to confirm your account, then sign in." };
  return { ok: true, next: safeNext(str(f, "next"), "/account") };
}

export async function signOut(): Promise<void> {
  await auth.signOut();
}

export async function requestPasswordReset(_: FormState, f: FormData): Promise<FormState> {
  if (!(await allow("reset", 5, 15 * 60_000))) return { error: TOO_MANY };
  const parsed = email.safeParse(str(f, "email"));
  if (!parsed.success) return { error: "Enter a valid email.", fields: { email: "Enter a valid email." } };
  const origin = await siteOrigin();
  const { link } = await auth.requestReset(parsed.data, origin);
  if (link) await sendEmail({ to: parsed.data, ...passwordReset(link, origin), kind: "password-reset" });
  // same answer either way, so nobody can test which emails have accounts
  return { ok: true, message: "If there's an account with that email, we've sent a link to reset the password. It works for one hour." };
}

export async function resetPassword(_: FormState, f: FormData): Promise<FormState> {
  if (!(await allow("reset-confirm", 10, 15 * 60_000))) return { error: TOO_MANY };
  const parsed = z
    .object({ token: z.string().min(10), password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords don't match." })
    .safeParse({ token: str(f, "token"), password: str(f, "password"), confirm: str(f, "confirm") });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const r = await auth.resetPassword(parsed.data.token, parsed.data.password);
  if (!r.ok) return { error: r.error };
  return { ok: true, next: "/account" };
}

export async function updateProfile(_: FormState, f: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Please sign in again." };
  const parsed = z
    .object({ firstName: name, lastName: name, phone: optionalPhone, newsletter: z.boolean() })
    .safeParse({ firstName: str(f, "firstName"), lastName: str(f, "lastName"), phone: str(f, "phone"), newsletter: f.get("newsletter") === "on" });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  await db.customers.update(user.id, parsed.data);
  if (parsed.data.newsletter) await db.subscribers.add(user.email, "account");
  else {
    const sub = (await db.subscribers.list()).find((x) => x.email === user.email);
    if (sub) await db.subscribers.remove(sub.id);
  }
  return { ok: true, message: "Saved." };
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Please sign in again." };
  if (!(await allow("change-password", 5, 15 * 60_000))) return { error: TOO_MANY };
  const parsed = z
    .object({ current: z.string().min(1, "Enter your current password."), password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords don't match." })
    .safeParse({ current: str(f, "current"), password: str(f, "password"), confirm: str(f, "confirm") });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const r = await auth.changePassword(user.id, parsed.data.current, parsed.data.password);
  if (!r.ok) return { error: r.error, fields: { current: r.error } };
  return { ok: true, message: "Password changed." };
}

const addressInput = z.object({
  id: z.string().optional(),
  label: z.string().trim().max(30),
  firstName: name,
  lastName: name,
  phone: optionalPhone,
  building: z.string().trim().min(1, "Add your building or villa.").max(120),
  apartment: z.string().trim().max(120),
  area: z.string().trim().min(1, "Add your area.").max(120),
  emirate,
  isDefault: z.boolean(),
});

export async function saveAddress(_: FormState, f: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Please sign in again." };
  const parsed = addressInput.safeParse({
    id: str(f, "id") || undefined,
    label: str(f, "label") || "Home",
    firstName: str(f, "firstName"),
    lastName: str(f, "lastName"),
    phone: str(f, "phone"),
    building: str(f, "building"),
    apartment: str(f, "apartment"),
    area: str(f, "area"),
    emirate: str(f, "emirate"),
    isDefault: f.get("isDefault") === "on",
  });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const existing = await db.addresses.list(user.id);
  if (parsed.data.id && !existing.some((a) => a.id === parsed.data.id)) return { error: "That address wasn't found." };
  await db.addresses.save({ ...parsed.data, customerId: user.id, isDefault: parsed.data.isDefault || existing.length === 0 });
  return { ok: true, message: "Address saved." };
}

export async function deleteAddress(id: string): Promise<void> {
  const user = await getUser();
  if (user) await db.addresses.remove(user.id, id);
}
