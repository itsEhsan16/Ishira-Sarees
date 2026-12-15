import { z } from "zod";
import { EMIRATES } from "@/lib/data/types";

export const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(200);

/** UAE mobile or landline, with or without +971. */
export const uaePhone = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s()-]/g, ""))
  .refine((s) => /^(\+971|00971|0)?[1-9]\d{7,8}$/.test(s), "Enter a UAE number, like +971 50 000 0000.");

export const optionalPhone = z
  .string()
  .trim()
  .max(30)
  .refine((s) => s === "" || /^\+?[\d\s()-]{7,20}$/.test(s), "Enter a valid phone number.");

export const sareeItem = z.object({
  kind: z.literal("saree").optional(),
  slug: z.string().min(1).max(120),
  tailored: z.boolean(),
});

export const giftCardItem = z.object({
  kind: z.literal("gift-card"),
  id: z.string().min(1).max(60),
  amount: z.number().int().min(100).max(20000),
  to: z.string().trim().min(1).max(80),
  email,
  from: z.string().trim().max(80),
  message: z.string().trim().max(300),
  date: z.string().max(10),
});

export const bagItem = z.union([sareeItem, giftCardItem]);
export const bagItems = z.array(bagItem).max(50);
export const slugList = z.array(z.string().min(1).max(120)).max(200);

export const emirate = z.enum(EMIRATES);

/** First field error per field, for showing under inputs. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
