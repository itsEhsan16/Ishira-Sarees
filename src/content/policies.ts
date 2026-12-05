// Policy pages: /policies/shipping, /returns, /terms, /privacy.
// The facts match what the site promises elsewhere (free insured UAE delivery,
// same-day in Dubai, 7-day returns with the Silk Mark tag on).
// TODO(client): review all policy wording with a lawyer before launch.

import type { ArticleBlock } from "@/content/articles";
import { SAME_DAY_AED } from "@/content/bag";
import { STUDIO } from "@/content/pages";

export type Policy = {
  slug: "shipping" | "returns" | "terms" | "privacy";
  title: string;
  /** short name for the side list */
  label: string;
  intro: string;
  updated: string;
  body: ArticleBlock[];
};

const UPDATED = "2026-12-01";

export const policies: Policy[] = [
  {
    slug: "shipping",
    label: "Shipping",
    title: "Shipping in the UAE",
    intro: "Free, insured delivery to every emirate.",
    updated: UPDATED,
    body: [
      { type: "h2", text: "Delivery times" },
      { type: "p", text: "Standard delivery is free and takes 2–4 working days to anywhere in the UAE. Every parcel is insured until it reaches you." },
      { type: "p", text: `Same-day delivery is available in Dubai for AED ${SAME_DAY_AED} when you order before 2 pm.` },
      { type: "h2", text: "Tracking" },
      { type: "p", text: "We email you a tracking link when your order leaves the studio. You can also message us on WhatsApp for an update." },
      { type: "h2", text: "Gift orders" },
      { type: "p", text: "You can choose a delivery date at checkout and send the saree to a different address. We leave prices out of gift parcels." },
      { type: "h2", text: "Gift cards" },
      { type: "p", text: "Gift cards are sent by email, on the day you choose. There is no delivery charge." },
      { type: "h2", text: "Outside the UAE" },
      { type: "p", text: "We only deliver in the UAE for now. If you live elsewhere in the GCC, contact us and we'll see what we can do." },
      {
        type: "checklist",
        title: "In short",
        items: ["Free, insured delivery", "2–4 working days", `Same-day in Dubai for AED ${SAME_DAY_AED}`, "Tracking link by email"],
      },
    ],
  },
  {
    slug: "returns",
    label: "Returns",
    title: "Returns and exchanges",
    intro: "Changed your mind? Send it back within 7 days.",
    updated: UPDATED,
    body: [
      { type: "h2", text: "What you can return" },
      { type: "p", text: "You can return a saree within 7 days of delivery, as long as it hasn't been worn or washed and the Silk Mark tag is still attached." },
      { type: "p", text: "Sarees with a tailored blouse can be returned, but we can't refund the tailoring cost. Gift cards can't be returned." },
      { type: "h2", text: "How to return" },
      { type: "p", text: "Message us on WhatsApp or email us with your order number. We'll arrange a free pick-up from your address in the UAE." },
      { type: "h2", text: "Refunds" },
      { type: "p", text: "Once we receive the saree and check it, we refund you to the original payment method. It usually takes 5–10 working days to show in your account." },
      { type: "h2", text: "Exchanges" },
      { type: "p", text: "Every saree is one of a kind, so we can't swap it for the same one. We're happy to help you choose another, and we'll refund any difference." },
      { type: "h2", text: "If something is wrong" },
      { type: "p", text: "If a saree arrives damaged, or isn't pure silk, contact us within 7 days. We'll collect it and refund you in full." },
      {
        type: "checklist",
        title: "In short",
        items: ["Return within 7 days", "Unworn, with the Silk Mark tag on", "Free pick-up in the UAE", "Refund to your original payment"],
      },
    ],
  },
  {
    slug: "terms",
    label: "Terms",
    title: "Terms of sale",
    intro: "The rules for buying from Ishira.",
    updated: UPDATED,
    body: [
      { type: "h2", text: "About us" },
      { type: "p", text: `Ishira sells handwoven Kanjivaram sarees online and from our studio at ${STUDIO.address.join(", ")}.` },
      { type: "h2", text: "Prices and payment" },
      { type: "p", text: "All prices are in UAE dirhams (AED) and include VAT. We take payment when you place your order. Card payments are handled securely by our payment provider; we never see your full card number." },
      { type: "h2", text: "Your order" },
      { type: "p", text: "Every saree is one of a kind. If a saree sells out before your payment goes through, we'll let you know and refund you in full." },
      { type: "h2", text: "Colours and photos" },
      { type: "p", text: "We photograph every saree in daylight, but colours can look a little different on screens. Handwoven silk can have small irregularities. These are part of the craft, not faults." },
      { type: "h2", text: "Tailored blouses" },
      { type: "p", text: "If you choose a tailored blouse, we'll contact you for measurements after you order. Tailoring adds a few days to delivery." },
      { type: "h2", text: "Gift cards and codes" },
      { type: "p", text: "Gift cards are valid for two years and can't be exchanged for cash. Discount codes can't be used on gift cards, and only one code can be used per order." },
      { type: "h2", text: "Governing law" },
      { type: "p", text: "These terms are governed by the laws of the UAE and the Emirate of Dubai." },
    ],
  },
  {
    slug: "privacy",
    label: "Privacy",
    title: "Privacy policy",
    intro: "What we collect, why, and how to ask us to delete it.",
    updated: UPDATED,
    body: [
      { type: "h2", text: "What we collect" },
      { type: "p", text: "When you order, we keep your name, email, phone number and delivery address. If you sign up for emails, we keep your email address. We don't store your card details." },
      { type: "h2", text: "How we use it" },
      { type: "p", text: "We use your details to deliver your order, send you updates about it, and reply when you contact us. We only send marketing emails if you ask for them." },
      { type: "h2", text: "Who we share it with" },
      { type: "p", text: "Only the companies that help us run the shop: our payment provider, our courier and our email service. We never sell your data." },
      { type: "h2", text: "Cookies" },
      { type: "p", text: "We use a few cookies and your browser's storage to keep your bag and wishlist, and to understand how the site is used." },
      { type: "h2", text: "Your rights" },
      { type: "p", text: `You can ask us for a copy of your data, or ask us to delete it, at any time. Email ${STUDIO.email}.` },
    ],
  },
];

export const getPolicy = (slug: string) => policies.find((p) => p.slug === slug);
