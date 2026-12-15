import type { Metadata } from "next";
import { AdminTitle, Empty, Panel, Table, td, th, shortDate, smallBtn } from "@/components/admin/ui";
import SimpleForm, { adminInput, adminLabel } from "@/components/admin/SimpleForm";
import ActionButton from "@/components/admin/ActionButton";
import { deleteCoupon, resendGiftCard, saveCoupon, toggleCoupon } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import type { Coupon } from "@/lib/data/types";
import { formatAED } from "@/lib/format";

export const metadata: Metadata = { title: "Codes & gift cards" };

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" }) : "");

function CouponFields({ c }: { c?: Coupon }) {
  return (
    <>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <label className={adminLabel}>
          Code
          <input name="code" defaultValue={c?.code} required className={`${adminInput} uppercase`} />
        </label>
        <label className={adminLabel}>
          Type
          <select name="type" defaultValue={c?.type ?? "percent"} className={adminInput}>
            <option value="percent">Percent off sarees</option>
            <option value="fixed">AED off sarees</option>
          </select>
        </label>
        <label className={adminLabel}>
          Value
          <input name="value" type="number" min={1} step="any" defaultValue={c?.value} required className={adminInput} />
        </label>
        <label className={adminLabel}>
          Minimum saree total (AED)
          <input name="minOrderAed" type="number" min={0} defaultValue={c?.minOrderAed ?? 0} className={adminInput} />
        </label>
        <label className={adminLabel}>
          Starts (optional)
          <input name="startsAt" type="date" defaultValue={day(c?.startsAt ?? null)} className={adminInput} />
        </label>
        <label className={adminLabel}>
          Ends (optional)
          <input name="expiresAt" type="date" defaultValue={day(c?.expiresAt ?? null)} className={adminInput} />
        </label>
        <label className={adminLabel}>
          Total uses allowed (optional)
          <input name="usageLimit" type="number" min={1} defaultValue={c?.usageLimit ?? ""} className={adminInput} />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-[13px] text-ink">
          <input type="checkbox" name="active" defaultChecked={c?.active ?? true} className="size-4" />
          Active
        </label>
      </div>
    </>
  );
}

export default function AdminCoupons() {
  return <Coupons />;
}

async function Coupons() {
  await requireAdmin();
  const [coupons, cards] = await Promise.all([db.coupons.list(), db.giftCards.list()]);
  return (
    <div className="flex flex-col gap-8">
      <AdminTitle title="Discount codes" sub="Codes take money off sarees only, never gift cards. One code per order." />
      {coupons.length ? (
        <Table>
          <thead>
            <tr>
              <th className={th}>Code</th>
              <th className={th}>Discount</th>
              <th className={th}>Used</th>
              <th className={th}>Dates</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className={`${td} font-mono`}>{c.code}</td>
                <td className={td}>
                  {c.type === "percent" ? `${c.value}%` : formatAED(c.value)}
                  {c.minOrderAed > 0 && <span className="block text-[12px] text-muted">over {formatAED(c.minOrderAed)}</span>}
                </td>
                <td className={td}>
                  {c.usedCount}
                  {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                </td>
                <td className={`${td} text-[13px] text-muted`}>
                  {c.startsAt || c.expiresAt ? `${c.startsAt ? shortDate(c.startsAt) : "Now"} – ${c.expiresAt ? shortDate(c.expiresAt) : "no end"}` : "Always"}
                </td>
                <td className={td}>
                  <ActionButton run={() => toggleCoupon(c.id, !c.active)} className={smallBtn}>
                    {c.active ? "Active" : "Off"}
                  </ActionButton>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No codes yet.</Empty>
      )}
      {coupons.length > 0 && (
        <div className="flex flex-col gap-2">
          {coupons.map((c) => (
            <details key={c.id} className="rounded-2xl border border-ink/12 bg-white/60 px-5 py-3">
              <summary className="cursor-pointer text-[14px] text-ink">
                Edit <span className="font-mono">{c.code}</span>
              </summary>
              <div className="pt-4">
                <SimpleForm action={saveCoupon}>
                  <CouponFields c={c} />
                </SimpleForm>
                {c.usedCount === 0 && (
                  <div className="mt-3">
                    <ActionButton run={() => deleteCoupon(c.id)} confirmText={`Delete ${c.code}?`} className="text-[12px] text-oxblood underline">
                      Delete code
                    </ActionButton>
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      )}
      <Panel title="New code" className="max-w-[760px]">
        <SimpleForm action={saveCoupon} submit="Add code" resetOnSave>
          <CouponFields />
        </SimpleForm>
      </Panel>

      <div>
        <AdminTitle title="Gift cards" sub="Made when someone buys a gift card. Customers enter the code at checkout." />
        {cards.length ? (
          <Table>
            <thead>
              <tr>
                <th className={th}>Code</th>
                <th className={th}>For</th>
                <th className={th}>From</th>
                <th className={th}>Amount</th>
                <th className={th}>Left</th>
                <th className={th}>Sent</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody>
              {cards.map((g) => (
                <tr key={g.id}>
                  <td className={`${td} font-mono`}>{g.code}</td>
                  <td className={td}>
                    {g.to}
                    <span className="block text-[12px] text-muted">{g.email}</span>
                  </td>
                  <td className={td}>{g.from}</td>
                  <td className={td}>{formatAED(g.amount)}</td>
                  <td className={td}>{formatAED(g.balance)}</td>
                  <td className={`${td} text-[13px]`}>{g.sentAt ? shortDate(g.sentAt) : g.sendOn ? `On ${g.sendOn}` : "Not yet"}</td>
                  <td className={`${td} text-right`}>
                    <ActionButton run={() => resendGiftCard(g.id)} className={smallBtn} done="Sent">
                      {g.sentAt ? "Resend" : "Send now"}
                    </ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <Empty>No gift cards sold yet.</Empty>
        )}
      </div>
    </div>
  );
}
