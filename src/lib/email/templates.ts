import "server-only";
import type { Booking, ContactMessage, GiftCard, Order } from "@/lib/data/types";
import { formatAED } from "@/lib/format";

/*
 * Plain HTML emails in the site's colours. Kept simple on purpose so they
 * render the same in Gmail, Outlook and iOS Mail. Copy follows the site rules:
 * short, plain sentences.
 */

const C = { bg: "#fffdf8", sand: "#f4ead6", ink: "#2e1b2d", muted: "#6f5f6d", primary: "#3f263e", gold: "#b8932a" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function layout(title: string, body: string, origin: string) {
  return `<!doctype html><html><body style="margin:0;background:${C.bg};font-family:Helvetica,Arial,sans-serif;color:${C.ink}">
<table width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}"><tr><td align="center" style="padding:32px 16px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">
<tr><td align="center" style="padding-bottom:24px"><a href="${origin}" style="font-family:Georgia,serif;font-size:26px;letter-spacing:6px;color:${C.gold};text-decoration:none">ISHIRA</a></td></tr>
<tr><td style="background:#ffffff;border-radius:16px;padding:32px">
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:28px;color:${C.ink}">${esc(title)}</h1>
${body}
</td></tr>
<tr><td align="center" style="padding-top:20px;font-size:12px;color:${C.muted}">Ishira · Handwoven Kanjivaram silk sarees · Dubai, UAE</td></tr>
</table></td></tr></table></body></html>`;
}

const p = (s: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.5;color:${C.ink}">${s}</p>`;
const small = (s: string) => `<p style="margin:0 0 10px;font-size:13px;line-height:1.5;color:${C.muted}">${s}</p>`;
const button = (href: string, label: string) =>
  `<p style="margin:22px 0"><a href="${href}" style="display:inline-block;background:${C.primary};color:#ffffff;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:14px">${esc(label)}</a></p>`;
const row = (label: string, value: string, strong = false) =>
  `<tr><td style="padding:6px 0;font-size:14px;color:${strong ? C.ink : C.muted}">${esc(label)}</td><td align="right" style="padding:6px 0;font-size:14px;color:${C.ink};${strong ? "font-weight:bold" : ""}">${esc(value)}</td></tr>`;

function orderTable(o: Order) {
  const lines = o.lines.map((l) => row(`${l.name} · ${l.note}`, formatAED(l.price))).join("");
  const q = o.quote;
  return `<table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.sand};margin:12px 0">${lines}</table>
<table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${C.sand}">
${row("Subtotal", formatAED(q.subtotal))}
${q.wrap ? row("Gift box", formatAED(q.wrap)) : ""}
${row("Delivery", q.delivery ? formatAED(q.delivery) : "Free")}
${q.discount ? row(`Discount (${o.couponCode})`, `– ${formatAED(q.discount)}`) : ""}
${q.giftCard ? row("Gift card", `– ${formatAED(q.giftCard)}`) : ""}
${row("Total (VAT included)", formatAED(q.total), true)}
</table>`;
}

const addressLine = (o: Order) =>
  [o.address.building, o.address.apartment, o.address.area, o.address.emirate && `${o.address.emirate}, UAE`].filter(Boolean).join(", ");

const orderLink = (o: Order, origin: string) =>
  o.customerId ? `${origin}/account/orders/${o.id}` : `${origin}/order-confirmed?order=${o.id}&key=${o.accessKey}`;

export function orderConfirmation(o: Order, origin: string) {
  const ships = o.lines.some((l) => l.kind === "saree");
  const body =
    p(`Hi ${esc(o.firstName)}, thank you for your order. Here is your receipt.`) +
    small(`Order ${o.number}${o.invoiceNumber ? ` · Invoice ${o.invoiceNumber}` : ""}`) +
    orderTable(o) +
    (ships ? p(`We'll deliver to ${esc(addressLine(o))}. ${o.delivery === "same-day" ? "Same-day delivery in Dubai." : "Standard delivery takes 2–4 working days."}`) : "") +
    button(orderLink(o, origin), "View your order") +
    small(`Download your invoice: <a href="${origin}/api/invoice/${o.id}?key=${o.accessKey}" style="color:${C.primary}">${o.invoiceNumber ?? "invoice"}</a>`) +
    small("Questions? Just reply to this email.");
  return {
    subject: `Your Ishira order ${o.number}`,
    html: layout("Thank you for your order", body, origin),
    text: `Thank you for your order ${o.number}. Total ${formatAED(o.quote.total)}. View it at ${orderLink(o, origin)}`,
  };
}

export function orderShipped(o: Order, origin: string) {
  const tracking = o.trackingNumber
    ? p(`${esc(o.carrier || "Courier")} tracking number: <strong>${esc(o.trackingNumber)}</strong>${o.trackingUrl ? ` · <a href="${esc(o.trackingUrl)}" style="color:${C.primary}">Track it</a>` : ""}`)
    : "";
  const body = p(`Hi ${esc(o.firstName)}, your order ${o.number} is on its way.`) + tracking + button(orderLink(o, origin), "View your order");
  return {
    subject: `Your Ishira order ${o.number} is on its way`,
    html: layout("Your order is on its way", body, origin),
    text: `Your order ${o.number} is on its way.${o.trackingNumber ? ` Tracking: ${o.trackingNumber} ${o.trackingUrl}` : ""}`,
  };
}

export function orderUpdate(o: Order, origin: string) {
  const what =
    o.status === "delivered"
      ? "has been delivered. We hope you love it."
      : o.status === "cancelled"
        ? "has been cancelled. If you paid, the refund goes back to your card within 5–10 days."
        : o.status === "refunded"
          ? "has been refunded. It can take 5–10 days to reach your card."
          : `is now ${o.status}.`;
  const body = p(`Hi ${esc(o.firstName)}, your order ${o.number} ${what}`) + button(orderLink(o, origin), "View your order");
  return {
    subject: `Update on your Ishira order ${o.number}`,
    html: layout("Order update", body, origin),
    text: `Your order ${o.number} ${what}`,
  };
}

export function giftCardEmail(g: GiftCard, origin: string) {
  const body =
    p(`Hi ${esc(g.to)}, ${esc(g.from || "someone")} sent you an Ishira gift card.`) +
    (g.message ? `<p style="margin:0 0 18px;font-family:Georgia,serif;font-style:italic;font-size:19px;color:${C.primary}">“${esc(g.message)}”</p>` : "") +
    `<p style="margin:0 0 6px;font-size:13px;color:${C.muted}">Amount</p><p style="margin:0 0 14px;font-size:24px">${formatAED(g.amount)}</p>` +
    `<p style="margin:0 0 6px;font-size:13px;color:${C.muted}">Your code</p><p style="margin:0 0 14px;font-size:22px;letter-spacing:2px;font-family:monospace">${g.code}</p>` +
    small("Enter the code at checkout. It doesn't expire.") +
    button(`${origin}/shop`, "Choose a saree");
  return {
    subject: `${g.from || "Someone"} sent you an Ishira gift card`,
    html: layout("A gift for you", body, origin),
    text: `${g.from || "Someone"} sent you an Ishira gift card for ${formatAED(g.amount)}. Code: ${g.code}. Use it at ${origin}/shop`,
  };
}

export function passwordReset(link: string, origin: string) {
  const body = p("We got a request to reset your password. The link works for one hour.") + button(link, "Choose a new password") + small("If you didn't ask for this, you can ignore this email.");
  return { subject: "Reset your Ishira password", html: layout("Reset your password", body, origin), text: `Reset your password: ${link}` };
}

export function welcome(firstName: string, origin: string) {
  const body = p(`Hi ${esc(firstName)}, your Ishira account is ready. You can save sarees, track orders and check out faster.`) + button(`${origin}/shop`, "Shop sarees");
  return { subject: "Welcome to Ishira", html: layout("Welcome to Ishira", body, origin), text: `Your Ishira account is ready. ${origin}/shop` };
}

export function newsletterWelcome(origin: string) {
  const body = p("Thanks for signing up. We'll email you about new sarees and offers, about once a month.") + button(`${origin}/shop`, "See new arrivals");
  return { subject: "You're on the Ishira list", html: layout("You're on the list", body, origin), text: "Thanks for signing up to Ishira emails." };
}

export function contactToStore(m: ContactMessage, origin: string) {
  const body =
    p(`<strong>${esc(m.name)}</strong> · ${esc(m.email)}${m.phone ? ` · ${esc(m.phone)}` : ""}`) +
    small(`About: ${esc(m.topic)}${m.orderNumber ? ` · Order ${esc(m.orderNumber)}` : ""}`) +
    p(esc(m.message).replace(/\n/g, "<br>")) +
    button(`${origin}/admin/messages`, "Open in admin");
  return { subject: `New message: ${m.topic} from ${m.name}`, html: layout("New message", body, origin), text: `${m.name} (${m.email}): ${m.message}` };
}

export function contactReceipt(m: ContactMessage, origin: string) {
  const body = p(`Hi ${esc(m.name)}, thanks for your message. We'll reply within a day.`) + small(`You wrote: “${esc(m.message.slice(0, 300))}”`);
  return { subject: "We got your message", html: layout("Thanks for getting in touch", body, origin), text: "Thanks for your message. We'll reply within a day." };
}

const bookingWhen = (b: Booking) =>
  `${new Date(`${b.date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${b.time}`;

export function bookingToStore(b: Booking, origin: string) {
  const body =
    p(`<strong>${esc(b.name)}</strong> · ${esc(b.email)} · ${esc(b.phone)}`) +
    p(`${esc(bookingWhen(b))} · ${esc(b.reason)}${b.guests ? ` · ${esc(b.guests)}` : ""}`) +
    (b.notes ? p(esc(b.notes)) : "") +
    button(`${origin}/admin/bookings`, "Open in admin");
  return { subject: `Studio visit request: ${b.name}, ${bookingWhen(b)}`, html: layout("New studio visit request", body, origin), text: `${b.name} wants to visit ${bookingWhen(b)}.` };
}

export function bookingReceipt(b: Booking, origin: string) {
  const body =
    p(`Hi ${esc(b.name)}, thanks for asking to visit our Dubai studio on ${esc(bookingWhen(b))}.`) +
    p("We'll confirm the time by WhatsApp or email within a day.");
  return { subject: "Your studio visit request", html: layout("We got your request", body, origin), text: `We got your request to visit on ${bookingWhen(b)}. We'll confirm within a day.` };
}

export function bookingConfirmed(b: Booking, origin: string) {
  const body = p(`Hi ${esc(b.name)}, your visit to our Dubai studio is confirmed for ${esc(bookingWhen(b))}.`) + small("Dubai Design District. Reply to this email if you need to change it.");
  return { subject: "Your studio visit is confirmed", html: layout("See you soon", body, origin), text: `Your visit is confirmed for ${bookingWhen(b)}.` };
}
