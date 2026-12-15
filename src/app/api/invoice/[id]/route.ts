import { db } from "@/lib/data";
import { getUser } from "@/lib/auth";
import { formatAED } from "@/lib/format";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * A printable tax invoice (HTML; the browser's "Save as PDF" makes the file).
 * Open to the order's private link, its customer and admins.
 */
export async function GET(req: Request, ctx: RouteContext<"/api/invoice/[id]">) {
  const { id } = await ctx.params;
  const key = new URL(req.url).searchParams.get("key");
  const [order, user, settings] = await Promise.all([db.orders.get(id), getUser(), db.settings.get()]);
  const allowed = order && ((key && key === order.accessKey) || (user && (user.isAdmin || order.customerId === user.id)));
  if (!order || !allowed || !order.invoiceNumber) return new Response("Not found", { status: 404 });

  const s = settings.seller;
  const q = order.quote;
  const date = new Date(order.paidAt ?? order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const addr = [order.address.building, order.address.apartment, order.address.area, order.address.emirate && `${order.address.emirate}, UAE`].filter(Boolean).join(", ");
  const row = (label: string, value: string, bold = false) =>
    `<tr${bold ? ' class="total"' : ""}><td>${esc(label)}</td><td class="r">${esc(value)}</td></tr>`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Invoice ${esc(order.invoiceNumber)}</title>
<meta name="robots" content="noindex">
<style>
  body{font-family:Helvetica,Arial,sans-serif;color:#2e1b2d;margin:0;background:#f6f1e7}
  .page{max-width:760px;margin:32px auto;background:#fff;padding:48px;border-radius:12px}
  h1{font-family:Georgia,serif;font-weight:normal;font-size:30px;margin:0}
  .brand{font-family:Georgia,serif;letter-spacing:6px;color:#b8932a;font-size:22px}
  .grid{display:flex;justify-content:space-between;gap:24px;margin:28px 0}
  .muted{color:#6f5f6d;font-size:13px;line-height:1.6}
  table{width:100%;border-collapse:collapse;font-size:14px}
  th{text-align:left;font-weight:normal;color:#6f5f6d;border-bottom:1px solid #e8dcc6;padding:8px 0}
  td{padding:10px 0;border-bottom:1px solid #f1e9da;vertical-align:top}
  .r{text-align:right}
  .total td{font-weight:bold;border-bottom:none;padding-top:14px}
  .print{display:inline-block;margin:0 auto 24px;padding:10px 20px;border-radius:999px;background:#3f263e;color:#fff;border:0;font-size:14px;cursor:pointer}
  @media print{body{background:#fff}.page{margin:0;padding:0}.noprint{display:none}}
</style></head><body>
<div class="noprint" style="text-align:center;padding-top:24px"><button class="print" onclick="window.print()">Print or save as PDF</button></div>
<div class="page">
  <div class="grid" style="margin-top:0;align-items:flex-start">
    <div><div class="brand">ISHIRA</div><p class="muted">${esc(s.legalName)}<br>${esc(s.address)}${s.trn ? `<br>TRN ${esc(s.trn)}` : ""}<br>${esc(s.email)}${s.phone ? ` · ${esc(s.phone)}` : ""}</p></div>
    <div style="text-align:right"><h1>Tax invoice</h1><p class="muted">Invoice ${esc(order.invoiceNumber)}<br>Order ${esc(order.number)}<br>${esc(date)}</p></div>
  </div>
  <div class="grid">
    <div><p class="muted"><strong style="color:#2e1b2d">Bill to</strong><br>${esc(order.firstName)} ${esc(order.lastName)}<br>${esc(order.email)}<br>${esc(order.phone)}${addr ? `<br>${esc(addr)}` : ""}</p></div>
  </div>
  <table>
    <thead><tr><th>Item</th><th class="r">Amount</th></tr></thead>
    <tbody>
      ${order.lines.map((l) => row(`${l.name} · ${l.note}`, formatAED(l.price))).join("")}
    </tbody>
  </table>
  <table style="margin-top:18px">
    ${row("Subtotal", formatAED(q.subtotal))}
    ${q.wrap ? row("Gift box", formatAED(q.wrap)) : ""}
    ${row("Delivery", q.delivery ? formatAED(q.delivery) : "Free")}
    ${q.discount ? row(`Discount (${order.couponCode})`, `– ${formatAED(q.discount)}`) : ""}
    ${q.giftCard ? row("Gift card", `– ${formatAED(q.giftCard)}`) : ""}
    ${row("Total paid", formatAED(q.total), true)}
    <tr><td class="muted">Includes VAT at ${settings.vatRate}%</td><td class="r muted">AED ${q.vat.toFixed(2)}</td></tr>
  </table>
  <p class="muted" style="margin-top:32px">Thank you for shopping with Ishira.</p>
</div></body></html>`;

  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex" } });
}
