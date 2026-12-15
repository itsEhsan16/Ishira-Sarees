-- Ishira store: tables, functions and security.
-- Run once on a new Supabase project (SQL editor or `supabase db push`),
-- then run supabase/seed.sql for the first sarees, categories and settings.
--
-- The site only talks to the database from the server with the service-role
-- key. Row level security is on for every table with no policies for
-- customers, so the anon key on its own can't read or change anything
-- (except active sarees and categories, which are public anyway).

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------

create table public.categories (
  id text primary key,
  label text not null,
  description text not null default '',
  sort_order integer not null default 0
);

create table public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  detail text not null default '',
  tagline text not null default '',
  description text not null default '',
  story text not null default '',
  price_aed numeric(12, 2) not null check (price_aed >= 0),
  tag text,
  image text not null default '',
  hover_image text,
  image_position text,
  gallery jsonb not null default '[]'::jsonb,
  categories text[] not null default '{}',
  colour text not null default '',
  colour_name text not null default '',
  motif text not null default '',
  occasion text[] not null default '{}',
  weave text not null default '',
  specs jsonb not null default '[]'::jsonb,
  stock integer not null default 0 check (stock >= 0),
  low_stock_threshold integer not null default 1,
  sold_count integer not null default 0 check (sold_count >= 0),
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  is_featured boolean not null default false,
  rank integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_rank_idx on public.products (rank);
create index products_categories_idx on public.products using gin (categories);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Customers (one row per Supabase Auth user)
-- ---------------------------------------------------------------------------

create table public.customers (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  phone text not null default '',
  newsletter boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create index customers_email_idx on public.customers (email);

-- Make the customers row as soon as someone signs up. The app also creates it
-- on first sign-in if it's missing, so this is a safety net.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.customers (id, email, first_name, last_name, newsletter)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    coalesce(new.raw_user_meta_data ->> 'newsletter', '') = 'true'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.addresses (
  id text primary key,
  customer_id uuid not null references public.customers (id) on delete cascade,
  label text not null default '',
  first_name text not null default '',
  last_name text not null default '',
  phone text not null default '',
  building text not null default '',
  apartment text not null default '',
  area text not null default '',
  emirate text not null default '',
  is_default boolean not null default false
);

create index addresses_customer_idx on public.addresses (customer_id);

create table public.wishlists (
  customer_id uuid primary key references public.customers (id) on delete cascade,
  slugs text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.carts (
  customer_id uuid primary key references public.customers (id) on delete cascade,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------

create table public.orders (
  id text primary key,
  number text not null unique,
  access_key text not null,
  customer_id uuid references public.customers (id) on delete set null,
  email text not null,
  phone text not null default '',
  first_name text not null default '',
  last_name text not null default '',
  address jsonb not null,
  delivery text not null check (delivery in ('standard', 'same-day')),
  gift jsonb,
  lines jsonb not null default '[]'::jsonb,
  coupon_code text,
  gift_card_code text,
  quote jsonb not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'processing', 'succeeded', 'failed', 'refunded')),
  payment_method text not null check (payment_method in ('card', 'apple-pay')),
  payment_provider text not null check (payment_provider in ('test', 'stripe')),
  payment_ref text,
  carrier text not null default '',
  tracking_number text not null default '',
  tracking_url text not null default '',
  invoice_number text unique,
  notes text not null default '',
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  -- for the admin search box ("first last")
  search_name text generated always as (lower(first_name || ' ' || last_name)) stored
);

create index orders_customer_idx on public.orders (customer_id);
create index orders_email_idx on public.orders (email);
create index orders_created_idx on public.orders (created_at desc);
create index orders_payment_ref_idx on public.orders (payment_ref);
create index orders_paid_idx on public.orders (paid_at) where paid_at is not null;
-- lets "does any order contain this saree?" use an index
create index orders_lines_idx on public.orders using gin (lines jsonb_path_ops);

create table public.coupons (
  id text primary key,
  code text not null unique check (code = upper(code)),
  type text not null check (type in ('percent', 'fixed')),
  value numeric(12, 2) not null check (value >= 0),
  active boolean not null default true,
  starts_at timestamptz,
  expires_at timestamptz,
  min_order_aed numeric(12, 2) not null default 0,
  usage_limit integer,
  used_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.gift_cards (
  id text primary key,
  code text not null unique,
  amount numeric(12, 2) not null check (amount >= 0),
  balance numeric(12, 2) not null check (balance >= 0),
  "to" text not null default '',
  email text not null default '',
  "from" text not null default '',
  message text not null default '',
  -- a plain date (YYYY-MM-DD) or empty for "straight away"
  send_on text not null default '',
  order_id text references public.orders (id) on delete set null,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index gift_cards_order_idx on public.gift_cards (order_id);

-- ---------------------------------------------------------------------------
-- Store settings: one row holding the StoreSettings object
-- ---------------------------------------------------------------------------

create table public.settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Forms, emails and payments
-- ---------------------------------------------------------------------------

create table public.bookings (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  date text not null default '',
  time text not null default '',
  reason text not null default '',
  guests text not null default '',
  notes text not null default '',
  status text not null default 'new' check (status in ('new', 'confirmed', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.messages (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  topic text not null default '',
  order_number text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'replied')),
  created_at timestamptz not null default now()
);

create table public.subscribers (
  id text primary key,
  email text not null unique,
  source text not null default '',
  created_at timestamptz not null default now()
);

-- A copy of every email the site sends (the last 300).
create table public.outbox (
  id text primary key,
  "to" text not null,
  subject text not null,
  html text not null,
  text text not null,
  kind text not null default '',
  created_at timestamptz not null default now()
);

create index outbox_created_idx on public.outbox (created_at desc);

create or replace function public.trim_outbox()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.outbox
  where id in (select id from public.outbox order by created_at desc, id desc offset 300);
  return null;
end;
$$;

create trigger outbox_trim
  after insert on public.outbox
  for each statement execute function public.trim_outbox();

-- Stripe webhook events already handled, so a retry is ignored.
create table public.stripe_events (
  id text primary key,
  type text not null,
  created_at timestamptz not null default now()
);

create table public.counters (
  name text primary key,
  value bigint not null
);

-- First order is ISH-10001, first invoice ISH-YYYY-0001.
insert into public.counters (name, value) values ('order', 10000), ('invoice', 0)
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.addresses enable row level security;
alter table public.wishlists enable row level security;
alter table public.carts enable row level security;
alter table public.orders enable row level security;
alter table public.coupons enable row level security;
alter table public.gift_cards enable row level security;
alter table public.settings enable row level security;
alter table public.bookings enable row level security;
alter table public.messages enable row level security;
alter table public.subscribers enable row level security;
alter table public.outbox enable row level security;
alter table public.stripe_events enable row level security;
alter table public.counters enable row level security;

-- Public catalogue only. Everything else has no policy, so only the
-- service-role key (which skips RLS) can reach it.
create policy "Active sarees are public" on public.products
  for select to anon, authenticated
  using (status = 'active');

create policy "Categories are public" on public.categories
  for select to anon, authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- Functions the server calls with rpc()
-- ---------------------------------------------------------------------------

-- Adds one to a named counter and returns the new value.
create or replace function public.next_counter(p_name text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_value bigint;
begin
  insert into public.counters as c (name, value) values (p_name, 1)
  on conflict (name) do update set value = c.value + 1
  returning c.value into v_value;
  return v_value;
end;
$$;

-- Turns a pending order into a paid one, all in one transaction:
-- takes stock, counts the coupon use, spends the gift card and gives an
-- invoice number. Returns {"result": "ok" | "already-paid" | "not-found" |
-- "not-pending" | "out-of-stock", "sold_out": [names]}.
create or replace function public.finalize_paid_order(p_order_id text, p_payment_ref text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_sold_out text[];
  v_gift numeric;
  v_invoice bigint;
  v_now timestamptz := now();
  v_now_text text;
begin
  -- lock the order so two webhooks can't both finalize it
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    return jsonb_build_object('result', 'not-found');
  end if;

  if v_order.status in ('paid', 'processing', 'shipped', 'delivered') and v_order.payment_status = 'succeeded' then
    return jsonb_build_object('result', 'already-paid');
  end if;
  if v_order.status <> 'pending' then
    return jsonb_build_object('result', 'not-pending');
  end if;

  -- lock the sarees in this order, in a fixed order to avoid deadlocks
  perform 1
  from public.products p
  where p.slug in (
    select l ->> 'slug' from jsonb_array_elements(v_order.lines) l where l ->> 'kind' = 'saree'
  )
  order by p.id
  for update;

  -- every saree must still be in stock
  with wanted as (
    select l ->> 'slug' as slug, count(*) as n
    from jsonb_array_elements(v_order.lines) l
    where l ->> 'kind' = 'saree'
    group by 1
  )
  select coalesce(array_agg(l ->> 'name' order by t.ord), '{}')
  into v_sold_out
  from jsonb_array_elements(v_order.lines) with ordinality as t (l, ord)
  join wanted w on w.slug = t.l ->> 'slug'
  left join public.products p on p.slug = w.slug
  where t.l ->> 'kind' = 'saree'
    and coalesce(p.stock, 0) < w.n;

  if cardinality(v_sold_out) > 0 then
    return jsonb_build_object('result', 'out-of-stock', 'sold_out', to_jsonb(v_sold_out));
  end if;

  update public.products p
  set stock = p.stock - w.n,
      sold_count = p.sold_count + w.n
  from (
    select l ->> 'slug' as slug, count(*) as n
    from jsonb_array_elements(v_order.lines) l
    where l ->> 'kind' = 'saree'
    group by 1
  ) w
  where p.slug = w.slug;

  if v_order.coupon_code is not null then
    update public.coupons set used_count = used_count + 1 where code = v_order.coupon_code;
  end if;

  v_gift := coalesce((v_order.quote ->> 'giftCard')::numeric, 0);
  if v_order.gift_card_code is not null and v_gift > 0 then
    update public.gift_cards
    set balance = greatest(0, balance - v_gift)
    where code = v_order.gift_card_code;
  end if;

  v_invoice := public.next_counter('invoice');
  v_now_text := to_char(v_now at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');

  update public.orders
  set status = 'paid',
      payment_status = 'succeeded',
      payment_ref = p_payment_ref,
      paid_at = v_now,
      invoice_number = 'ISH-' || to_char(v_now at time zone 'utc', 'YYYY') || '-'
        || lpad(v_invoice::text, greatest(4, length(v_invoice::text)), '0'),
      history = history || jsonb_build_array(jsonb_build_object(
        'from', 'pending', 'to', 'paid', 'note', 'Payment received', 'at', v_now_text, 'by', 'system'
      ))
  where id = v_order.id;

  return jsonb_build_object('result', 'ok');
end;
$$;

-- Puts the stock back for a cancelled or refunded order.
create or replace function public.restock_order(p_order_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lines jsonb;
begin
  select lines into v_lines from public.orders where id = p_order_id;
  if not found then
    return;
  end if;

  update public.products p
  set stock = p.stock + w.n,
      sold_count = greatest(0, p.sold_count - w.n)
  from (
    select l ->> 'slug' as slug, count(*) as n
    from jsonb_array_elements(v_lines) l
    where l ->> 'kind' = 'saree'
    group by 1
  ) w
  where p.slug = w.slug;
end;
$$;

-- Deletes a category and takes it off every saree.
create or replace function public.remove_category(p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products set categories = array_remove(categories, p_id) where p_id = any (categories);
  delete from public.categories where id = p_id;
end;
$$;

-- Sales for the admin dashboard: paid orders since p_from (or all time).
-- Returns {"orders", "revenue", "top": [{slug, name, sold, revenue}]}.
create or replace function public.sales_summary(p_from timestamptz)
returns jsonb
language sql
stable
set search_path = public
as $$
  with paid as (
    select o.*
    from public.orders o
    where o.status in ('paid', 'processing', 'shipped', 'delivered')
      and o.paid_at is not null
      and (p_from is null or o.paid_at >= p_from)
  ),
  sold as (
    select l ->> 'slug' as slug, l ->> 'name' as name, coalesce((l ->> 'price')::numeric, 0) as price, p.created_at
    from paid p, jsonb_array_elements(p.lines) l
    where l ->> 'kind' = 'saree'
  ),
  top as (
    select slug, (array_agg(name order by created_at))[1] as name, count(*) as sold, sum(price) as revenue
    from sold
    group by slug
    order by count(*) desc, sum(price) desc
    limit 5
  )
  select jsonb_build_object(
    'orders', (select count(*) from paid),
    'revenue', (select coalesce(sum((quote ->> 'total')::numeric), 0) from paid),
    'top', coalesce(
      (select jsonb_agg(jsonb_build_object('slug', slug, 'name', name, 'sold', sold, 'revenue', revenue) order by sold desc, revenue desc) from top),
      '[]'::jsonb
    )
  );
$$;

-- Only the service role may call these.
revoke execute on function public.next_counter(text) from public, anon, authenticated;
revoke execute on function public.finalize_paid_order(text, text) from public, anon, authenticated;
revoke execute on function public.restock_order(text) from public, anon, authenticated;
revoke execute on function public.remove_category(text) from public, anon, authenticated;
revoke execute on function public.sales_summary(timestamptz) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.trim_outbox() from public, anon, authenticated;

grant execute on function public.next_counter(text) to service_role;
grant execute on function public.finalize_paid_order(text, text) to service_role;
grant execute on function public.restock_order(text) to service_role;
grant execute on function public.remove_category(text) to service_role;
grant execute on function public.sales_summary(timestamptz) to service_role;

-- ---------------------------------------------------------------------------
-- Storage: public bucket for product photos (uploads go through the server)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;
