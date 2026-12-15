"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { EMIRATES, GIFT_MESSAGE_MAX, lineCount, type DeliveryMethod, type Wrap } from "@/content/bag";
import { formatAED } from "@/lib/format";
import { computeQuote, type AppliedCode } from "@/lib/pricing-core";
import { MaskIcon } from "@/components/ui/primitives";
import { useStore } from "@/components/store/StoreProvider";
import { checkCode } from "@/app/actions/bag";
import { checkoutPrefill, placeOrder, type CheckoutInput, type CheckoutPrefill, type PlaceOrderResult } from "@/app/actions/checkout";
import { useBag } from "./BagProvider";
import LineThumb from "./LineThumb";
import PaymentStep from "./PaymentStep";
import { Check, Field, FormBlock, Pair, primaryBtn, primaryBtnSm, RadioCard, Row, SelectField, TextArea } from "@/components/ui/form";
import { TrustList } from "./BagView";

type PayMethod = "card" | "apple-pay";
type Applied = { applied: AppliedCode; label: string };
type Placed = Extract<PlaceOrderResult, { ok: true }>;

/**
 * Figma 135:2203 (form) + 135:2371 (order summary).
 * The server prices the order and saves it; payment happens on the next step
 * (a test payment until Stripe keys are added, then Stripe's card form).
 */
export default function CheckoutForm() {
  const { ready, lines, items, clear, signedIn } = useBag();
  const { settings } = useStore();
  const router = useRouter();
  const params = useSearchParams();

  const [emirate, setEmirate] = useState<string>("Dubai");
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [gift, setGift] = useState(false);
  const [wrap, setWrap] = useState<Wrap>("box");
  const [giftName, setGiftName] = useState("");
  const [message, setMessage] = useState("");
  const [hidePrices, setHidePrices] = useState(true);
  const [otherAddress, setOtherAddress] = useState(false);
  const [newsletter, setNewsletter] = useState(true);
  const [saveAddress, setSaveAddress] = useState(true);
  const [pay, setPay] = useState<PayMethod>(params.get("pay") === "apple-pay" ? "apple-pay" : "card");
  const [code, setCode] = useState<Applied | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ message: string; fields: Record<string, string> } | null>(null);
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [done, setDone] = useState(false);
  const [prefill, setPrefill] = useState<CheckoutPrefill>(null);

  // Signed-in customers get their details and default address filled in.
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    checkoutPrefill()
      .then((p) => {
        if (!live || !p) return;
        setPrefill(p);
        if (p.address?.emirate) setEmirate(p.address.emirate);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [signedIn]);

  if (done) return <div className="min-h-screen" aria-busy="true" />;

  const finish = (o: Placed) => {
    setDone(true);
    clear();
    router.push(`/order-confirmed?order=${o.orderId}&key=${o.accessKey}`);
  };

  if (placed && placed.payment.provider !== "none") {
    return (
      <PaymentStep
        order={placed}
        onPaid={() => finish(placed)}
        onBack={() => setPlaced(null)}
      />
    );
  }

  if (!ready) return <div className="min-h-screen" aria-busy="true" />;

  if (!lines.length) {
    return (
      <section className="container-x flex min-h-[60vh] flex-col items-center justify-center gap-[18px] py-24 text-center">
        <h1 className="font-display text-[clamp(40px,4vw,56px)] leading-none text-ink">Your bag is empty</h1>
        <p className="t-body-l text-muted">Add a saree to your bag to check out.</p>
        <Link href="/shop" className={primaryBtnSm}>
          Shop sarees
        </Link>
      </section>
    );
  }

  // Gift cards go by email, so an order of only gift cards skips delivery and wrapping.
  const ships = lines.some((l) => l.kind === "saree");
  const soldOut = lines.filter((l) => l.soldOut);
  const q = computeQuote(lines, { delivery: ships ? delivery : "standard", wrap: ships && gift ? wrap : null }, settings, code?.applied ?? null, settings.vatRate);
  const err = (k: string) => error?.fields[k];
  const sareeSubtotal = lines.filter((l) => l.kind === "saree").reduce((t, l) => t + l.price, 0);
  const standardFree = settings.standardDeliveryAed === 0 || (settings.freeDeliveryOverAed > 0 && sareeSubtotal >= settings.freeDeliveryOverAed);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || soldOut.length) return;
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    setSending(true);
    setError(null);
    const res = await placeOrder({
      items,
      code: code?.applied.code ?? null,
      email: s("email"),
      phone: s("phone"),
      firstName: s("firstName"),
      lastName: s("lastName"),
      ships,
      address: ships
        ? { building: s("building"), apartment: s("apartment"), area: s("area"), emirate: emirate as CheckoutInput["address"]["emirate"] }
        : { building: "", apartment: "", area: "", emirate: "" },
      delivery: ships ? delivery : "standard",
      gift:
        ships && gift
          ? { wrap, name: giftName.trim(), date: s("giftDate"), message: message.trim(), hidePrices, otherAddress: otherAddress ? s("giftAddress") : "" }
          : null,
      paymentMethod: pay,
      newsletter,
      saveAddress,
    }).catch((): PlaceOrderResult => ({ ok: false, error: "Something went wrong. Please try again." }));
    setSending(false);
    if (!res.ok) {
      setError({ message: res.error, fields: res.fields ?? {} });
      if (res.fields?.code) setCode(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (res.payment.provider === "none") finish(res);
    else {
      setPlaced(res);
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <div className="container-x grid gap-12 pb-20 pt-8 lg:grid-cols-[minmax(0,660fr)_minmax(0,440fr)] lg:gap-[clamp(40px,5.5vw,80px)] xl:px-[120px] lg:pt-14">
      <form key={prefill ? "prefilled" : "empty"} onSubmit={onSubmit} className="flex flex-col gap-12 max-lg:order-2">
        <ol className="t-label flex items-center gap-3.5 text-ink" aria-label="Checkout steps">
          <li>Bag</li>
          <li aria-hidden className="h-px w-10 bg-ink/25" />
          <li aria-current="step">Details</li>
          <li aria-hidden className="h-px w-10 bg-ink/25" />
          <li className="text-muted/60">Payment</li>
        </ol>

        {(error || soldOut.length > 0) && (
          <div role="alert" className="rounded-xl border border-oxblood/40 bg-oxblood/5 px-5 py-4 text-[14px] leading-[1.5] text-oxblood">
            {soldOut.length > 0 ? (
              <>
                {soldOut.map((l) => l.name).join(", ")} {soldOut.length === 1 ? "has" : "have"} sold out.{" "}
                <Link href="/bag" className="underline underline-offset-2">
                  Go back to your bag
                </Link>{" "}
                to remove {soldOut.length === 1 ? "it" : "them"}.
              </>
            ) : (
              <>
                <p>{error!.message}</p>
                {Object.keys(error!.fields).length > 0 && (
                  <ul className="mt-1 list-disc pl-5">
                    {Object.entries(error!.fields).map(([k, v]) => (
                      <li key={k}>{v}</li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        )}

        {/* Contact */}
        <FormBlock n="01" title="Contact" aside={signedIn ? undefined : <Link href="/account/login?next=/checkout" className="text-[13px] tracking-[0.01em] text-ink underline underline-offset-4 hover:text-primary">Have an account? Log in</Link>}>
          <Pair>
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={prefill?.email} required aria-invalid={!!err("email")} />
            <Field label="Mobile" name="phone" type="tel" autoComplete="tel" placeholder="+971 50 000 0000" defaultValue={prefill?.phone} required aria-invalid={!!err("phone")} />
          </Pair>
          {!ships && (
            <Pair>
              <Field label="First name" name="firstName" autoComplete="given-name" defaultValue={prefill?.firstName} required />
              <Field label="Last name" name="lastName" autoComplete="family-name" defaultValue={prefill?.lastName} required />
            </Pair>
          )}
          <Check checked={newsletter} onChange={setNewsletter}>
            Email me about new arrivals
          </Check>
        </FormBlock>

        {ships && (
          <>
        {/* Delivery */}
        <FormBlock n="02" title="Delivery">
          <Pair>
            <Field label="First name" name="firstName" autoComplete="given-name" defaultValue={prefill?.firstName} required />
            <Field label="Last name" name="lastName" autoComplete="family-name" defaultValue={prefill?.lastName} required />
          </Pair>
          <Pair>
            <SelectField
              label="Emirate"
              value={emirate}
              onChange={(e) => {
                const v = e.target.value;
                setEmirate(v);
                if (v !== "Dubai") setDelivery("standard");
              }}
              options={EMIRATES}
              name="emirate"
              autoComplete="address-level1"
            />
            <Field label="Area" name="area" autoComplete="address-level3" defaultValue={prefill?.address?.area} required />
          </Pair>
          <Pair>
            <Field label="Building / villa" name="building" autoComplete="address-line1" defaultValue={prefill?.address?.building} required />
            <Field label="Apartment, floor (optional)" name="apartment" autoComplete="address-line2" defaultValue={prefill?.address?.apartment} />
          </Pair>
          {signedIn && (
            <Check checked={saveAddress} onChange={setSaveAddress}>
              Save this address to my account
            </Check>
          )}
          <fieldset className="flex flex-col gap-2.5 pt-2">
            <legend className="mb-2.5 text-[12px] leading-[1.2] tracking-[0.01em] text-muted">Delivery method</legend>
            <RadioCard
              name="delivery"
              checked={delivery === "standard"}
              onChange={() => setDelivery("standard")}
              title="Standard delivery"
              note="2–4 working days, insured"
              price={standardFree ? "Free" : formatAED(settings.standardDeliveryAed)}
            />
            <RadioCard
              name="delivery"
              checked={delivery === "same-day"}
              onChange={() => setDelivery("same-day")}
              disabled={emirate !== "Dubai"}
              title="Same-day in Dubai"
              note={emirate === "Dubai" ? "Order before 2 pm" : "Only for addresses in Dubai"}
              price={formatAED(settings.sameDayAed)}
            />
          </fieldset>
        </FormBlock>

        {/* Gifting */}
        <FormBlock n="03" title="Gifting">
          <div className={`relative flex flex-col gap-5 overflow-hidden rounded-xl px-6 pb-6 pt-[22px] transition-colors ${gift ? "border-[1.5px] border-primary bg-sand/30" : "border border-ink/22"}`}>
            <div className="flex items-center gap-3.5">
              <MaskIcon src="/icons/gift.svg" size={22} className="text-primary" />
              <div className="flex flex-1 flex-col gap-0.5 leading-[1.2]">
                <p id="gift-label" className="text-[15px] tracking-[0.01em] text-ink">
                  This is a gift
                </p>
                <p className="text-[12px] tracking-[0.01em] text-muted">We&apos;ll wrap it and leave out the prices</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={gift}
                aria-labelledby="gift-label"
                onClick={() => setGift((g) => !g)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${gift ? "bg-primary" : "bg-ink/25"}`}
              >
                <span className={`absolute top-[3px] size-[18px] rounded-full bg-bg transition-[left] duration-300 ease-(--ease-silk) ${gift ? "left-[23px]" : "left-[3px]"}`} />
              </button>
            </div>

            {gift && (
              <>
                <div className="h-px w-full bg-ink/12" />
                <fieldset className="flex flex-col gap-5">
                  <legend className="mb-5 text-[12px] leading-[1.2] tracking-[0.01em] text-muted">Wrapping</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <WrapCard checked={wrap === "tissue"} onChange={() => setWrap("tissue")} image="/images/weave/finishing.jpg" title="Tissue & ribbon" note="Tissue paper and a silk ribbon" price="Free" />
                    <WrapCard checked={wrap === "box"} onChange={() => setWrap("box")} image="/images/journal/gift.jpg" title="Gift box" note="A brown gift box with fresh jasmine" price={formatAED(settings.giftBoxAed)} />
                  </div>
                </fieldset>
                <Pair>
                  <Field label="Name on the card" name="giftName" value={giftName} onChange={(e) => setGiftName(e.target.value)} required />
                  <Field label="Deliver on (optional)" name="giftDate" type="date" min={new Date().toISOString().slice(0, 10)} />
                </Pair>
                <TextArea label="Your message" name="giftMessage" hint="We'll handwrite it on a card" value={message} maxLength={GIFT_MESSAGE_MAX} onChange={(e) => setMessage(e.target.value)} />
                <div className="flex flex-col gap-2.5">
                  <Check checked={hidePrices} onChange={setHidePrices}>
                    Hide prices (we&apos;ll email the invoice to you)
                  </Check>
                  <Check checked={otherAddress} onChange={setOtherAddress}>
                    Send to a different address
                  </Check>
                </div>
                {otherAddress && <Field label="Their address" name="giftAddress" autoComplete="off" placeholder="Villa or building, area, emirate" required />}
                <div className="pointer-events-none absolute bottom-0 right-0 hidden size-[84px] opacity-50 sm:block">
                  <Image src="/images/journal/jasmine.png" alt="" fill sizes="84px" className="object-contain" />
                </div>
              </>
            )}
          </div>
        </FormBlock>
          </>
        )}

        {/* Payment */}
        <FormBlock n={ships ? "04" : "02"} title="Payment">
          <fieldset className="grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Payment method</legend>
            <RadioCard name="pay" checked={pay === "card"} onChange={() => setPay("card")} title="Card" />
            <RadioCard name="pay" checked={pay === "apple-pay"} onChange={() => setPay("apple-pay")} title="Apple Pay" />
          </fieldset>
          <p className="text-[13px] leading-[1.6] text-muted">
            {pay === "card" ? "You'll enter your card on the next step." : "You'll confirm with Apple Pay on the next step."} Your card details go straight to our payment provider. We never see or store them.
          </p>
        </FormBlock>

        <div className="flex flex-col gap-4">
          <button type="submit" disabled={sending || soldOut.length > 0} className={`${primaryBtn} w-full py-5 disabled:cursor-not-allowed disabled:opacity-60`}>
            <MaskIcon src="/icons/lock.svg" size={14} />
            {sending ? "Placing your order…" : q.total > 0 ? `Continue to payment · ${formatAED(q.total)}` : "Place order"}
          </button>
          <p className="text-center text-[12px] leading-[1.4] tracking-[0.01em] text-muted">
            Payments are processed securely by Stripe. By placing your order you agree to our{" "}
            <Link href="/policies/terms" className="underline underline-offset-2 hover:text-ink">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/policies/returns" className="underline underline-offset-2 hover:text-ink">
              Returns policy
            </Link>
            .
          </p>
        </div>
      </form>

      <OrderSummary q={q} code={code} setCode={setCode} delivery={ships ? delivery : null} gift={ships && gift} wrap={wrap} hidePrices={hidePrices} hasMessage={!!message.trim()} giftName={giftName.trim()} />
    </div>
  );
}

/* ---------- Summary (Figma 135:2371) ---------- */

function OrderSummary({
  q,
  code,
  setCode,
  delivery,
  gift,
  wrap,
  hidePrices,
  hasMessage,
  giftName,
}: {
  q: ReturnType<typeof computeQuote>;
  code: Applied | null;
  setCode: (c: Applied | null) => void;
  /** null when nothing ships (gift cards only) */
  delivery: DeliveryMethod | null;
  gift: boolean;
  wrap: Wrap;
  hidePrices: boolean;
  hasMessage: boolean;
  giftName: string;
}) {
  const { lines } = useBag();
  const { settings } = useStore();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const id = useId();
  const sareeSubtotal = lines.filter((l) => l.kind === "saree").reduce((s, l) => s + l.price, 0);

  const apply = async () => {
    const c = input.trim().toUpperCase();
    if (!c || checking) return;
    setChecking(true);
    const r = await checkCode(c, sareeSubtotal).catch(() => ({ ok: false as const, error: "We couldn't check that code. Try again." }));
    setChecking(false);
    if (r.ok) {
      setCode({ applied: r.applied, label: r.label });
      setInput("");
      setError("");
    } else setError(r.error);
  };

  const giftNote = [
    giftName ? `Gift for ${giftName}` : "Gift",
    wrap === "box" ? "Gift box" : "Tissue & ribbon",
    hasMessage && "Note",
    hidePrices && "No prices",
  ].filter(Boolean).join(" · ");

  return (
    <aside className="flex flex-col gap-5 self-start rounded-2xl bg-sand/35 p-6 sm:p-8 lg:sticky lg:top-8 max-lg:order-1" aria-labelledby="order-title">
      <div className="flex items-center justify-between leading-[1.2]">
        <h2 id="order-title" className="font-serif text-[28px] text-ink">
          Your order
        </h2>
        <p className="text-[13px] tracking-[0.01em] text-muted">{lineCount(lines)}</p>
      </div>

      <ul className="flex flex-col gap-5">
        {lines.map((l) => (
          <li key={l.slug} className="flex items-center gap-4">
            <LineThumb line={l} className="h-[90px] w-[72px] rounded-md" sizes="72px" />
            <div className="flex min-w-0 flex-1 flex-col gap-[3px] leading-[1.2]">
              <p className="font-serif text-[19px] text-ink">{l.name}</p>
              <p className="text-[12px] tracking-[0.01em] text-muted">
                {l.note}
                {l.tailored && ` +${formatAED(settings.tailoringAed)}`}
              </p>
              <p className="text-[12px] tracking-[0.01em] text-muted">{l.kind === "gift-card" ? l.detail : "Qty 1"}</p>
            </div>
            <p className="whitespace-nowrap text-[14px] leading-[1.2] tracking-[0.01em] text-ink">{formatAED(l.price)}</p>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-2">
        <div className="flex gap-2.5">
          <label htmlFor={`${id}-code`} className="sr-only">
            Gift card or discount code
          </label>
          <input
            id={`${id}-code`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                apply();
              }
            }}
            placeholder="Gift card or discount code"
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-code-err` : undefined}
            className="min-w-0 flex-1 rounded-lg border border-ink/22 bg-bg px-3.5 py-3 text-[13px] tracking-[0.01em] text-ink placeholder:text-muted/80 focus:border-primary focus:outline-none"
          />
          <button type="button" onClick={apply} disabled={checking} className="rounded-lg border border-ink/30 px-[18px] py-3 text-[13px] tracking-[0.01em] text-ink transition-colors hover:border-ink/60 disabled:opacity-60">
            {checking ? "Checking…" : "Apply"}
          </button>
        </div>
        {error && (
          <p id={`${id}-code-err`} role="alert" className="text-[12px] text-oxblood">
            {error}
          </p>
        )}
      </div>

      <div className="h-px w-full bg-ink/14" />
      <dl className="flex flex-col gap-2.5 text-[13px] leading-[1.2] tracking-[0.01em]">
        <Row label="Subtotal" value={formatAED(q.subtotal)} />
        {gift && wrap === "box" && <Row label="Gift box" value={formatAED(q.wrap)} labelClass="text-primary" />}
        {delivery ? (
          <Row label={`Delivery · ${delivery === "same-day" ? "Same-day" : "Standard"}`} value={q.delivery ? formatAED(q.delivery) : "Free"} />
        ) : (
          <Row label="Delivery · Email" value="Free" />
        )}
        {code && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">
              {code.label}{" "}
              <button type="button" onClick={() => setCode(null)} className="ml-1 underline underline-offset-2 hover:text-ink">
                Remove
              </button>
            </dt>
            <dd className="whitespace-nowrap text-ink">– {formatAED(code.applied.kind === "coupon" ? q.discount : q.giftCard)}</dd>
          </div>
        )}
      </dl>
      <div className="h-px w-full bg-ink/14" />
      <p className="flex items-baseline justify-between leading-[1.2]">
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] tracking-[0.01em] text-ink">Total</span>
          <span className="text-[12px] tracking-[0.01em] text-muted">VAT included</span>
        </span>
        <span className="whitespace-nowrap font-serif text-[30px] text-ink">{formatAED(q.total)}</span>
      </p>

      {gift && (
        <p className="flex items-center gap-3 rounded-[10px] bg-bg px-4 py-3.5 text-[12px] leading-[1.2] tracking-[0.01em] text-ink">
          <MaskIcon src="/icons/gift.svg" size={22} className="text-primary" />
          {giftNote}
        </p>
      )}
      <TrustList className="pt-1" />
    </aside>
  );
}

/* ---------- Checkout-only parts ---------- */

function WrapCard({ checked, onChange, image, title, note, price }: { checked: boolean; onChange: () => void; image: string; title: string; note: string; price: string }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3.5 rounded-[10px] bg-bg py-3 pl-3 pr-4 leading-[1.2] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-gold ${
        checked ? "border-[1.5px] border-primary" : "border border-ink/20 hover:border-ink/45"
      }`}
    >
      <input type="radio" name="wrap" className="sr-only" checked={checked} onChange={onChange} />
      <span className="relative size-[72px] shrink-0 overflow-hidden rounded-md">
        <Image src={image} alt="" fill sizes="72px" className="object-cover" />
      </span>
      <span className="flex flex-col gap-[3px]">
        <span className="text-[14px] tracking-[0.01em] text-ink">{title}</span>
        <span className="text-[12px] tracking-[0.01em] text-muted">{note}</span>
        <span className="text-[13px] tracking-[0.01em] text-ink">{price}</span>
      </span>
    </label>
  );
}
