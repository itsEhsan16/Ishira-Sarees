"use server";

import { z } from "zod";
import { db } from "@/lib/data";
import { email, fieldErrors, optionalPhone, uaePhone } from "@/lib/schemas";
import { allow, TOO_MANY } from "@/lib/rate-limit";
import { siteOrigin } from "@/lib/site";
import { sendEmail, storeEmail } from "@/lib/email";
import { bookingReceipt, bookingToStore, contactReceipt, contactToStore, newsletterWelcome } from "@/lib/email/templates";
import type { FormState } from "./account";

const str = (f: FormData, k: string) => String(f.get(k) ?? "");
// Bots fill every field, people never see this one.
const isBot = (f: FormData) => str(f, "company").length > 0;

export async function sendContact(_: FormState, f: FormData): Promise<FormState> {
  if (isBot(f)) return { ok: true };
  if (!(await allow("contact", 5, 10 * 60_000))) return { error: TOO_MANY };
  const parsed = z
    .object({
      name: z.string().trim().min(1, "Add your name.").max(80),
      email,
      phone: optionalPhone,
      topic: z.string().trim().min(1).max(40),
      orderNumber: z.string().trim().max(20),
      message: z.string().trim().min(5, "Add a short message.").max(1000),
    })
    .safeParse({ name: str(f, "name"), email: str(f, "email"), phone: str(f, "phone"), topic: str(f, "topic"), orderNumber: str(f, "order"), message: str(f, "message") });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const m = await db.messages.add(parsed.data);
  const origin = await siteOrigin();
  await sendEmail({ to: await storeEmail(), ...contactToStore(m, origin), kind: "contact-store", replyTo: m.email });
  await sendEmail({ to: m.email, ...contactReceipt(m, origin), kind: "contact-receipt" });
  return { ok: true };
}

export async function requestVisit(_: FormState, f: FormData): Promise<FormState> {
  if (isBot(f)) return { ok: true };
  if (!(await allow("booking", 5, 10 * 60_000))) return { error: TOO_MANY };
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const parsed = z
    .object({
      name: z.string().trim().min(1, "Add your name.").max(80),
      phone: uaePhone,
      email: z.union([email, z.literal("")]),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.").refine((d) => d >= tomorrow, "Choose a date from tomorrow."),
      time: z.string().trim().min(1, "Choose a time.").max(20),
      guests: z.string().trim().max(20),
      reason: z.string().trim().max(60),
    })
    .safeParse({
      name: str(f, "name"),
      phone: str(f, "phone"),
      email: str(f, "email").trim().toLowerCase(),
      date: str(f, "date"),
      time: str(f, "slot"),
      guests: str(f, "guests"),
      reason: str(f, "occasion"),
    });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const b = await db.bookings.add({ ...parsed.data, notes: "" });
  const origin = await siteOrigin();
  await sendEmail({ to: await storeEmail(), ...bookingToStore(b, origin), kind: "booking-store", replyTo: b.email || undefined });
  if (b.email) await sendEmail({ to: b.email, ...bookingReceipt(b, origin), kind: "booking-receipt" });
  return { ok: true };
}

export async function subscribe(_: FormState, f: FormData): Promise<FormState> {
  if (isBot(f)) return { ok: true };
  if (!(await allow("newsletter", 5, 10 * 60_000))) return { error: TOO_MANY };
  const parsed = email.safeParse(str(f, "email"));
  if (!parsed.success) return { error: "Please enter a valid email address." };
  if (await db.subscribers.add(parsed.data, str(f, "source").slice(0, 30) || "site")) {
    await sendEmail({ to: parsed.data, ...newsletterWelcome(await siteOrigin()), kind: "newsletter-welcome" });
  }
  return { ok: true };
}
