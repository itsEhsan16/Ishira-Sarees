"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { MaskIcon } from "./primitives";

/*
 * Shared form parts — first drawn for the checkout (Figma 135:2203) and used by
 * every form on the site, so inputs, radios, checks and buttons look the same.
 */

export const inputCls =
  "w-full rounded-lg border border-ink/22 bg-bg px-4 py-3.5 text-[14px] leading-[1.2] tracking-[0.01em] text-ink placeholder:text-muted/70 transition-colors focus:border-primary focus:shadow-[0_0_0_0.5px_var(--color-primary)] focus:outline-none user-invalid:border-oxblood";
export const labelCls = "text-[12px] leading-[1.2] tracking-[0.01em] text-muted";

const btn = "t-ui flex whitespace-nowrap items-center justify-center gap-2.5 rounded-full px-7 transition-colors duration-300";
/** Filled pill (Figma "Continue to checkout"). */
export const primaryBtn = `${btn} bg-primary py-[18px] text-bg hover:bg-dark`;
/** Outline pill (Figma "View bag"). */
export const outlineBtn = `${btn} border border-primary py-[17px] text-primary hover:bg-primary/8`;
/** Slightly shorter pills used for page-level actions (Figma 141:2366, 141:2494). */
export const primaryBtnSm = primaryBtn.replace("py-[18px]", "py-4");
export const outlineBtnSm = outlineBtn.replace("py-[17px]", "py-[15px]");

export function Pair({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

export function Field({ label, hint, ...props }: { label: string; hint?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <input id={id} {...props} aria-describedby={hint ? `${id}-hint` : undefined} className={inputCls} />
      {hint && (
        <p id={`${id}-hint`} className={labelCls}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function SelectField({
  label,
  options,
  ...props
}: { label: string; options: readonly string[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <div className="relative">
        <select id={id} {...props} className={`${inputCls} appearance-none pr-10`}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <MaskIcon src="/icons/chevron.svg" size={12} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink" />
      </div>
    </div>
  );
}

/** Textarea with an optional hint on the left and a character counter on the right. */
export function TextArea({
  label,
  hint,
  value,
  maxLength,
  ...props
}: { label: string; hint?: string; value: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        maxLength={maxLength}
        rows={3}
        aria-describedby={`${id}-hint`}
        {...props}
        className={`${inputCls} ${(props.rows ?? 3) > 3 ? "h-40" : "h-24"} resize-none`}
      />
      <p id={`${id}-hint`} className={`flex justify-between ${labelCls}`}>
        <span>{hint}</span>
        {maxLength && (
          <span>
            {value.length} / {maxLength}
          </span>
        )}
      </p>
    </div>
  );
}

function Dot({ on }: { on: boolean }) {
  return <span aria-hidden className={`size-[18px] shrink-0 rounded-full transition-[border] ${on ? "border-[5px] border-primary" : "border-[1.2px] border-ink/40"}`} />;
}

export function RadioCard({
  name,
  checked,
  onChange,
  title,
  note,
  price,
  disabled,
  value,
}: {
  name: string;
  /** What the form sends when this one is picked (defaults to the title). */
  value?: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  note?: string;
  price?: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex items-center gap-3.5 rounded-lg px-[18px] py-4 leading-[1.2] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-gold ${
        checked ? "border-[1.5px] border-primary bg-sand/30" : "border border-ink/22"
      } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-ink/45"}`}
    >
      <input type="radio" name={name} value={value ?? title} className="sr-only" checked={checked} onChange={onChange} disabled={disabled} />
      <Dot on={checked} />
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[14px] tracking-[0.01em] text-ink">{title}</span>
        {note && <span className="text-[12px] tracking-[0.01em] text-muted">{note}</span>}
      </span>
      {price && <span className="text-[14px] tracking-[0.01em] text-ink">{price}</span>}
    </label>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[13px] leading-[1.2] tracking-[0.01em] text-ink has-focus-visible:[&>span]:outline-2 has-focus-visible:[&>span]:outline-gold">
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden className={`grid size-[18px] shrink-0 place-items-center rounded-[4px] ${checked ? "bg-primary text-bg" : "border-[1.2px] border-ink/40 bg-bg"}`}>
        {checked && <MaskIcon src="/icons/check.svg" size={12} />}
      </span>
      {children}
    </label>
  );
}

/** Label / value row inside a <dl> (order summaries). */
export function Row({ label, value, labelClass = "text-muted" }: { label: string; value: string; labelClass?: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className={labelClass}>{label}</dt>
      <dd className="whitespace-nowrap text-right text-ink">{value}</dd>
    </div>
  );
}

/** "01  Contact" style form section heading (Figma 135:2211). */
export function FormBlock({ n, title, aside, children }: { n?: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4" aria-label={title}>
      <div className="flex items-end justify-between gap-4 leading-[1.2]">
        <h2 className="flex items-baseline gap-3.5">
          {n && <span className="t-label text-gold">{n}</span>}
          <span className="font-serif text-[28px] text-ink">{title}</span>
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Sent state for forms (check circle as in the bag drawer). */
export function SentNotice({ title, body, children }: { title: string; body: ReactNode; children?: ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-start gap-4 rounded-2xl bg-sand/35 p-8">
      <span className="grid size-9 place-items-center rounded-full bg-primary text-bg">
        <MaskIcon src="/icons/check.svg" size={14} />
      </span>
      <h2 className="font-serif text-[28px] leading-[1.2] text-ink">{title}</h2>
      <p className="t-body-m text-muted">{body}</p>
      {children}
    </div>
  );
}
