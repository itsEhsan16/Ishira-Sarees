"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { EMIRATES } from "@/content/bag";
import type { Address } from "@/lib/data/types";
import { Check, Field, Pair, outlineBtnSm, primaryBtnSm, SelectField } from "@/components/ui/form";
import { deleteAddress, saveAddress, type FormState } from "@/app/actions/account";
import FormError from "./FormError";

/** Saved delivery addresses: add, edit, remove, choose the default. */
export default function AddressBook({ addresses }: { addresses: Address[] }) {
  const [editing, setEditing] = useState<Address | "new" | null>(addresses.length ? null : "new");
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <div className="flex flex-col gap-6">
      {addresses.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="flex flex-col gap-1.5 rounded-2xl border border-ink/12 p-5 text-[14px] text-ink">
              <p className="t-label text-gold">
                {a.label}
                {a.isDefault && " · Default"}
              </p>
              <p>
                {a.firstName} {a.lastName}
              </p>
              <p>{[a.building, a.apartment, a.area].filter(Boolean).join(", ")}</p>
              <p>{a.emirate}, UAE</p>
              {a.phone && <p className="text-muted">{a.phone}</p>}
              <div className="mt-2 flex gap-4 text-[13px]">
                <button type="button" onClick={() => setEditing(a)} className="underline underline-offset-4 hover:text-primary">
                  Edit
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      await deleteAddress(a.id);
                      router.refresh();
                    })
                  }
                  className="text-muted underline underline-offset-4 hover:text-oxblood"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing ? (
        <AddressForm key={editing === "new" ? "new" : editing.id} address={editing === "new" ? null : editing} onDone={() => { setEditing(null); router.refresh(); }} onCancel={addresses.length ? () => setEditing(null) : undefined} />
      ) : (
        <button type="button" onClick={() => setEditing("new")} className={`${outlineBtnSm} self-start px-8`}>
          Add an address
        </button>
      )}
    </div>
  );
}

function AddressForm({ address: a, onDone, onCancel }: { address: Address | null; onDone: () => void; onCancel?: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveAddress, null);
  const [isDefault, setIsDefault] = useState(a?.isDefault ?? false);
  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);
  return (
    <form action={action} className="flex flex-col gap-4 rounded-2xl bg-sand/30 p-6">
      <h2 className="font-serif text-[22px] text-ink">{a ? "Edit address" : "New address"}</h2>
      <FormError state={state} />
      {a && <input type="hidden" name="id" value={a.id} />}
      <Pair>
        <Field label="Name for this address" name="label" defaultValue={a?.label ?? "Home"} placeholder="Home, Office…" />
        <Field label="Mobile (optional)" name="phone" type="tel" defaultValue={a?.phone} placeholder="+971 50 000 0000" autoComplete="tel" />
      </Pair>
      <Pair>
        <Field label="First name" name="firstName" defaultValue={a?.firstName} autoComplete="given-name" required />
        <Field label="Last name" name="lastName" defaultValue={a?.lastName} autoComplete="family-name" required />
      </Pair>
      <Pair>
        <SelectField label="Emirate" name="emirate" defaultValue={a?.emirate ?? "Dubai"} options={EMIRATES} autoComplete="address-level1" />
        <Field label="Area" name="area" defaultValue={a?.area} autoComplete="address-level3" required />
      </Pair>
      <Pair>
        <Field label="Building / villa" name="building" defaultValue={a?.building} autoComplete="address-line1" required />
        <Field label="Apartment, floor (optional)" name="apartment" defaultValue={a?.apartment} autoComplete="address-line2" />
      </Pair>
      <input type="hidden" name="isDefault" value={isDefault ? "on" : ""} />
      <Check checked={isDefault} onChange={setIsDefault}>
        Use as my default address
      </Check>
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className={`${primaryBtnSm} px-8 disabled:opacity-60`}>
          {pending ? "Saving…" : "Save address"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={`${outlineBtnSm} px-8`}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
