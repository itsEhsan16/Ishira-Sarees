"use client";

import { useActionState, useState, useTransition } from "react";
import type { Order, OrderStatus } from "@/lib/data/types";
import { resendOrderEmail, updateOrder } from "@/app/actions/admin";
import type { FormState } from "@/app/actions/account";
import FormError from "@/components/account/FormError";
import { statusLabel } from "@/components/account/OrderStatus";
import { darkBtn, smallBtn } from "./ui";

const input = "w-full rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink";
const label = "flex flex-col gap-1 text-[12px] text-muted";

/** Status, tracking and notes for one order. */
export default function OrderAdminForm({ order, next }: { order: Order; next: OrderStatus[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateOrder, null);
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [resending, startResend] = useTransition();
  const [resent, setResent] = useState(false);
  const changing = status !== order.status;

  return (
    <form action={action} className="flex flex-col gap-4" key={order.status}>
      <input type="hidden" name="id" value={order.id} />
      <FormError state={state} />
      {state?.ok && (
        <p role="status" className="text-[13px] text-primary">
          {state.message}
        </p>
      )}
      <label className={label}>
        Status
        <select name="status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} className={input} disabled={!next.length}>
          <option value={order.status}>{statusLabel(order.status)} (now)</option>
          {next.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>
      </label>
      {changing && (
        <>
          <label className={label}>
            Note for the history (optional)
            <input name="note" className={input} maxLength={200} />
          </label>
          <label className="flex items-center gap-2 text-[13px] text-ink">
            <input type="checkbox" name="notify" defaultChecked className="size-4 accent-[var(--color-primary)]" />
            Email the customer about this
          </label>
          {(status === "cancelled" || status === "refunded") && (
            <p className="rounded-lg bg-oxblood/5 px-3 py-2 text-[12px] text-oxblood">
              {order.paymentProvider === "stripe" ? "Refund the payment in Stripe too. " : ""}The sarees go back on sale.
            </p>
          )}
        </>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>
          Courier
          <input name="carrier" defaultValue={order.carrier} placeholder="Aramex, Emirates Post…" className={input} />
        </label>
        <label className={label}>
          Tracking number
          <input name="trackingNumber" defaultValue={order.trackingNumber} className={input} />
        </label>
      </div>
      <label className={label}>
        Tracking link
        <input name="trackingUrl" type="url" defaultValue={order.trackingUrl} placeholder="https://" className={input} />
      </label>
      <label className={label}>
        Notes (only the team sees these)
        <textarea name="notes" defaultValue={order.notes} rows={3} className={`${input} resize-y`} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={darkBtn}>
          {pending ? "Saving…" : changing ? `Save and mark ${statusLabel(status).toLowerCase()}` : "Save"}
        </button>
        {order.status !== "pending" && (
          <button
            type="button"
            disabled={resending}
            className={smallBtn}
            onClick={() =>
              startResend(async () => {
                await resendOrderEmail(order.id);
                setResent(true);
              })
            }
          >
            {resent ? "Email sent" : resending ? "Sending…" : order.status === "shipped" ? "Resend shipped email" : "Resend receipt"}
          </button>
        )}
      </div>
    </form>
  );
}
