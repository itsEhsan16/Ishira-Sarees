"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowIcon } from "@/components/ui/primitives";

/**
 * Email sign-up line on a dark photo. UI only; Resend wiring lands in Phase 6.
 * `submit="arrow"` (homepage) or `submit="text"` (Journal: a gold SUBSCRIBE label).
 */
export default function NewsletterForm({
  placeholder,
  submit = "arrow",
}: {
  placeholder: string;
  submit?: "arrow" | "text";
}) {
  const id = useId();
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email")?.toString().trim() ?? "";
    setState(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "done" : "error");
  };

  if (state === "done") {
    return (
      <p className="t-ui flex h-[43px] w-[min(440px,85vw)] items-center justify-center border-b border-bg" role="status">
        Thank you — you’re on the list.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="group/f relative w-[min(440px,85vw)]">
      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>
      <input
        id={`${id}-email`}
        name="email"
        type="email"
        autoComplete="email"
        placeholder={placeholder}
        aria-invalid={state === "error"}
        aria-describedby={state === "error" ? `${id}-error` : undefined}
        onInput={() => state === "error" && setState("idle")}
        className={`t-ui w-full border-b border-bg/60 bg-transparent py-3 text-bg outline-none ${
          submit === "text" ? "pr-28 placeholder:text-bg/70" : "pr-8 placeholder:text-bg"
        }`}
      />
      {/* animated focus underline */}
      <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-700 ease-(--ease-silk) group-focus-within/f:scale-x-100" />
      {submit === "text" ? (
        <button
          type="submit"
          className="t-label absolute right-0 top-1/2 -translate-y-1/2 p-1 text-gold transition-opacity duration-300 hover:opacity-75"
        >
          Subscribe
        </button>
      ) : (
        <button
          type="submit"
          aria-label="Subscribe"
          className="absolute right-0 top-1/2 -translate-y-1/2 p-1 transition-transform duration-500 ease-(--ease-silk) hover:translate-x-1"
        >
          <ArrowIcon tone="bg" />
        </button>
      )}
      {state === "error" && (
        <p id={`${id}-error`} className="t-ui absolute left-0 top-full mt-2 text-left text-gold">
          Please enter a valid email address.
        </p>
      )}
    </form>
  );
}
