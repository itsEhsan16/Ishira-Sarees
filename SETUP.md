# Ishira setup

The site works with no accounts connected. Until keys are added:

- Data (sarees, orders, customers, codes, messages) is saved in the `.data` folder on the machine running the site.
- Checkout uses a test payment step. No card is asked for and nothing is charged.
- Emails are not sent. A copy of each one is kept in **Admin → Sent emails**.

Each service below turns on by itself once its keys are in `.env.local` (or in the host's environment settings). Restart the site after adding keys.

## 1. Run it locally

```
pnpm install
cp .env.example .env.local
pnpm dev
```

Set `ADMIN_EMAIL`, `LOCAL_ADMIN_EMAIL` and `LOCAL_ADMIN_PASSWORD` in `.env.local`. Sign in at `/account/login` with that email and password, then open `/admin`.

## 2. Supabase (database, accounts, photos)

1. Create a project at supabase.com. Pick a region near the UAE (for example Mumbai or Frankfurt).
2. In **SQL Editor**, run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`. The seed adds the 20 sarees, 5 collections, store settings and the `WELCOME10` code.
3. In **Project Settings → API**, copy these into the environment:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only, never share it)
4. In **Authentication → URL Configuration**:
   - Site URL: the live address, for example `https://ishira.ae`
   - Redirect URLs: add `https://ishira.ae/account/reset-password`
5. In **Authentication → Email Templates → Reset Password**, set the link to:
   `{{ .SiteURL }}/account/reset-password?token_hash={{ .TokenHash }}`
   This lets the reset link work on any device, not only the browser that asked for it.
6. Optional: in **Authentication → SMTP**, use Resend's SMTP details so sign-up and reset emails come from your own domain.
7. Sign up on the site with the email in `ADMIN_EMAIL`. That account can open `/admin`.

The `LOCAL_ADMIN_*` keys are not used once Supabase is on.

Moving test data from `.data` into Supabase is not automatic. Anything created locally (test orders, accounts) stays local. If you change the sarees in `src/lib/data/seed.ts`, rebuild the seed file with:

```
node --experimental-strip-types scripts/make-seed-sql.mjs
```

## 3. Stripe (card payments)

1. In the Stripe dashboard, copy the keys into:
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
2. In **Developers → Webhooks**, add an endpoint: `https://<your-site>/api/webhooks/stripe`
   - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy its signing secret into `STRIPE_WEBHOOK_SECRET`
3. Use test keys (`sk_test_…`, `pk_test_…`) first and place an order with Stripe's test card. Switch to live keys when that works.

Orders are only marked paid when the webhook arrives, so the webhook is required. To try it locally, use the Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.

When both Stripe keys are set, the test payment step disappears.

## 4. Resend (emails)

1. Add and verify the domain (for example `ishira.ae`) in Resend.
2. Set `RESEND_API_KEY`, and `EMAIL_FROM` to a sender on that domain, for example `Ishira <hello@ishira.ae>`.

Emails sent: order confirmed, order on its way, other order updates, gift cards, password reset, welcome, newsletter welcome, contact and studio visit receipts, plus copies of contact and visit requests to the store.

## 5. Going live (Vercel)

- Add every key from `.env.local` to the Vercel project, with `NEXT_PUBLIC_SITE_URL` set to the live address.
- **Supabase must be connected before going live.** Vercel does not keep files between requests, so the `.data` store would lose orders.
- Fill in the store details in **Admin → Settings**: legal name, TRN, address, contact email and delivery fees. These show on invoices and emails.

## Still to change before launch

- The WhatsApp number (`+971 4 000 0000`) is a placeholder. Search the code for `WHATSAPP` and `97140000000` to replace it.
- Sarees start with 1 in stock each. Change stock in **Admin → Sarees**.
