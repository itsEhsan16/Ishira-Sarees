import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/data";

/** The signed-in customer for this request, or null. */
export const getUser = cache(() => auth.currentUser());

/** Signed-in customer, or a redirect to sign in that comes back to `next`. */
export async function requireUser(next = "/account") {
  const user = await getUser();
  if (!user) redirect(`/account/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Admin only. Everyone else gets a 404, so the admin area isn't advertised. */
export async function requireAdmin() {
  const user = await getUser();
  if (!user?.isAdmin) notFound();
  return user;
}

/** Only allow redirects back into this site. */
export const safeNext = (next: unknown, fallback = "/account") =>
  typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
