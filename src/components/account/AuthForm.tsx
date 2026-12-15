"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Check, Field, Pair, primaryBtn, SentNotice } from "@/components/ui/form";
import { signIn, signUp, type FormState } from "@/app/actions/account";
import { useBag } from "@/components/bag/BagProvider";
import FormError from "./FormError";

/** Sign in / create account card. */
export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const login = mode === "login";
  const [news, setNews] = useState(true);
  const [state, action, pending] = useActionState<FormState, FormData>(login ? signIn : signUp, null);
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const { resync } = useBag();

  // Signed in: merge this browser's bag and wishlist into the account, then go on.
  useEffect(() => {
    if (!state?.ok || !state.next) return;
    resync()
      .catch(() => undefined)
      .finally(() => {
        router.replace(state.next!);
        router.refresh();
      });
  }, [state, resync, router]);

  if (state?.ok && state.message) {
    return <SentNotice title="Check your email" body={state.message} />;
  }

  const f = state?.fields ?? {};
  const keep = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div className="relative overflow-hidden rounded-2xl bg-sand/35 p-6 sm:p-10">
      <div className="pointer-events-none absolute -right-4 -top-4 hidden size-[110px] opacity-60 sm:block">
        <Image src="/images/journal/jasmine.png" alt="" fill sizes="110px" className="object-contain" />
      </div>
      <h1 className="font-serif text-[clamp(30px,2.6vw,36px)] leading-[1.2] text-ink">{login ? "Sign in" : "Create an account"}</h1>
      <p className="mt-2 text-[13px] leading-[1.4] tracking-[0.01em] text-muted">
        {login ? "Track orders and see your saved sarees." : "Save sarees, track orders and check out faster."}
      </p>

      <form action={action} className="mt-8 flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        <FormError state={state} />
        {!login && (
          <>
            {/* honeypot: hidden from people, bots fill it in */}
            <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            <Pair>
              <Field label="First name" name="firstName" autoComplete="given-name" required aria-invalid={!!f.firstName} />
              <Field label="Last name" name="lastName" autoComplete="family-name" required aria-invalid={!!f.lastName} />
            </Pair>
          </>
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" required aria-invalid={!!f.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={login ? "current-password" : "new-password"}
          minLength={login ? undefined : 8}
          hint={login ? undefined : "At least 8 characters"}
          required
          aria-invalid={!!f.password}
        />
        {login ? (
          <Link href="/account/forgot-password" className="-mt-1 self-start text-[12px] tracking-[0.01em] text-ink underline underline-offset-4 hover:text-primary">
            Forgot your password?
          </Link>
        ) : (
          <>
            <input type="hidden" name="newsletter" value={news ? "on" : ""} />
            <Check checked={news} onChange={setNews}>
              Email me about new arrivals
            </Check>
          </>
        )}
        <button type="submit" disabled={pending || !!state?.ok} className={`${primaryBtn} mt-2 w-full disabled:opacity-60`}>
          {pending || state?.ok ? (login ? "Signing in…" : "Creating your account…") : login ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
        {login ? "New to Ishira? " : "Already have an account? "}
        <Link href={(login ? "/account/register" : "/account/login") + keep} className="text-ink underline underline-offset-4 hover:text-primary">
          {login ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </div>
  );
}
