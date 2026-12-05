"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Field, Pair, primaryBtn, SentNotice } from "@/components/ui/form";

/**
 * Sign in / create account card.
 * TODO(client): Phase 3 connects this to Supabase Auth. Until then it only
 * checks the fields and explains that guest checkout works.
 */
export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const login = mode === "login";
  const [sent, setSent] = useState(false);
  const [news, setNews] = useState(true);

  if (sent) {
    return (
      <SentNotice
        title="Accounts open soon"
        body="We're still setting up accounts. You can order as a guest today, and we'll email your receipt and delivery updates."
      >
        <Link href="/shop" className={`${primaryBtn} mt-2`}>
          Shop sarees
        </Link>
      </SentNotice>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-sand/35 p-6 sm:p-10">
      <div className="pointer-events-none absolute -right-4 -top-4 hidden size-[110px] opacity-60 sm:block">
        <Image src="/images/journal/jasmine.png" alt="" fill sizes="110px" className="object-contain" />
      </div>
      <h1 className="font-serif text-[clamp(30px,2.6vw,36px)] leading-[1.2] text-ink">{login ? "Sign in" : "Create an account"}</h1>
      <p className="mt-2 text-[13px] leading-[1.4] tracking-[0.01em] text-muted">
        {login ? "Track orders and see your saved sarees." : "Save sarees, track orders and check out faster."}
      </p>

      <form
        className="mt-8 flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        {!login && (
          <Pair>
            <Field label="First name" name="firstName" autoComplete="given-name" required />
            <Field label="Last name" name="lastName" autoComplete="family-name" required />
          </Pair>
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={login ? "current-password" : "new-password"}
          minLength={8}
          hint={login ? undefined : "At least 8 characters"}
          required
        />
        {login ? (
          <Link href="/contact" className="-mt-1 self-start text-[12px] tracking-[0.01em] text-ink underline underline-offset-4 hover:text-primary">
            Forgot your password?
          </Link>
        ) : (
          <Check checked={news} onChange={setNews}>
            Email me about new arrivals
          </Check>
        )}
        <button type="submit" className={`${primaryBtn} mt-2 w-full`}>
          {login ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
        {login ? "New to Ishira? " : "Already have an account? "}
        <Link href={login ? "/account/register" : "/account/login"} className="text-ink underline underline-offset-4 hover:text-primary">
          {login ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </div>
  );
}
