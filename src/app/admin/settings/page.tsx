import type { Metadata } from "next";
import { AdminTitle, Panel } from "@/components/admin/ui";
import SimpleForm, { adminInput, adminLabel } from "@/components/admin/SimpleForm";
import { saveSettings } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db, usingSupabase } from "@/lib/data";
import { paymentMode } from "@/lib/payments";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettings() {
  return <Settings />;
}

async function Settings() {
  await requireAdmin();
  const s = await db.settings.get();
  const num = (name: keyof typeof s, label: string, hint?: string) => (
    <label className={adminLabel}>
      {label}
      <input name={name} type="number" min={0} step={name === "vatRate" ? "any" : 1} defaultValue={s[name] as number} className={adminInput} />
      {hint && <span>{hint}</span>}
    </label>
  );
  return (
    <div className="flex flex-col gap-6">
      <AdminTitle title="Settings" />
      <SimpleForm action={saveSettings} submit="Save settings" className="max-w-[860px]">
        <Panel title="Fees (AED)">
          <div className="grid gap-4 sm:grid-cols-3">
            {num("standardDeliveryAed", "Standard delivery", "0 = always free")}
            {num("freeDeliveryOverAed", "Free standard delivery over", "0 = off")}
            {num("sameDayAed", "Same-day in Dubai")}
            {num("giftBoxAed", "Gift box")}
            {num("tailoringAed", "Blouse tailoring")}
            {num("vatRate", "VAT %", "Prices include VAT")}
          </div>
        </Panel>
        <Panel title="Stock">
          <div className="grid gap-4 sm:grid-cols-3">{num("defaultLowStock", "Warn when stock falls below", "For sarees without their own number")}</div>
        </Panel>
        <Panel title="Contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={adminLabel}>
              Email for messages and visit requests
              <input name="contactEmail" type="email" defaultValue={s.contactEmail} required className={adminInput} />
            </label>
            <label className={adminLabel}>
              WhatsApp number
              <input name="whatsapp" defaultValue={s.whatsapp} placeholder="+971 50 000 0000" className={adminInput} />
            </label>
          </div>
        </Panel>
        <Panel title="On invoices">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={adminLabel}>
              Company name
              <input name="legalName" defaultValue={s.seller.legalName} required className={adminInput} />
            </label>
            <label className={adminLabel}>
              VAT number (TRN)
              <input name="trn" defaultValue={s.seller.trn} className={adminInput} />
            </label>
            <label className={`${adminLabel} sm:col-span-2`}>
              Address
              <input name="address" defaultValue={s.seller.address} className={adminInput} />
            </label>
            <label className={adminLabel}>
              Phone
              <input name="phone" defaultValue={s.seller.phone} className={adminInput} />
            </label>
            <label className={adminLabel}>
              Email
              <input name="sellerEmail" type="email" defaultValue={s.seller.email} required className={adminInput} />
            </label>
          </div>
        </Panel>
      </SimpleForm>
      <Panel title="Connections" className="max-w-[860px]">
        <ul className="flex flex-col gap-2 text-[14px] text-ink">
          <li>Data: {usingSupabase ? "Supabase" : "Local files on this computer (.data folder)"}</li>
          <li>Payments: {paymentMode() === "stripe" ? "Stripe" : "Test payments (no card is charged)"}</li>
          <li>Email: {process.env.RESEND_API_KEY ? "Resend" : "Not sending. Emails are kept under “Sent emails”."}</li>
        </ul>
      </Panel>
    </div>
  );
}
