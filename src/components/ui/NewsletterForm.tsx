"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { ArrowIcon } from "@/components/ui/primitives";
import { subscribe } from "@/app/actions/forms";

/**
 * Email sign-up line on a dark photo. Adds the email to the list (Admin →
 * Subscribers) and sends a welcome email.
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
  const [error, setError] = useState("Please enter a valid email address.");
  const [pending, start] = useTransition();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = data.get("email")?.toString().trim() ?? "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      setState("error");
      return;
    }
    data.set("source", submit === "text" ? "journal" : "home");
    start(async () => {
      const r = await subscribe(null, data).catch(() => ({ error: "Something went wrong. Please try again." }));
      if (r?.error) {
        setError(r.error);
        setState("error");
      } else setState("done");
    });
  };

  if (state === "done") {
    return (
      <p className="t-ui flex h-[43px] w-[min(440px,85vw)] items-center justify-center border-b border-bg" role="status">
        Thank you — you’re on the list.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={pending} className="group/f relative w-[min(440px,85vw)]">
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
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
          {error}
        </p>
      )}
    </form>
  );
}
