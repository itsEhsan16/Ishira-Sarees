import "server-only";
import { Resend } from "resend";
import { db } from "@/lib/data";

export type Email = { to: string; subject: string; html: string; text: string; kind: string; replyTo?: string };

const FROM = process.env.EMAIL_FROM || "Ishira <hello@ishira.ae>";

/**
 * Sends an email with Resend when RESEND_API_KEY is set. Without it, the email
 * is saved to the outbox (Admin → Outbox) so every flow can still be checked.
 * A failed send never breaks the action that triggered it.
 */
export async function sendEmail(e: Email): Promise<void> {
  try {
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({ from: FROM, to: e.to, subject: e.subject, html: e.html, text: e.text, replyTo: e.replyTo });
      if (error) throw new Error(error.message);
    }
    // keep a copy either way, so the admin can see what went out
    await db.outbox.add({ to: e.to, subject: e.subject, html: e.html, text: e.text, kind: e.kind });
  } catch (err) {
    console.error(`[email] ${e.kind} to ${e.to} failed:`, err);
  }
}

/** Where store notifications (contact, bookings) go. */
export async function storeEmail() {
  return (await db.settings.get()).contactEmail;
}
