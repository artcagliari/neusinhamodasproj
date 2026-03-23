-- Neusinha Modas - Schema completo Supabase
-- Execute no SQL Editor do Supabase (projeto novo)

create extension if not exists "pgcrypto";

-- =========================================================
-- ENUMS
-- =========================================================
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type user_role as enum ('customer', 'admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type order_status as enum (
      'pending_payment',
      'paid',
      'preparing',
      'shipped',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'refunded'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_status') then
    create type payment_status as enum ('pending', 'approved', 'failed', 'cancelled', 'refunded');
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_provider') then
    create type payment_provider as enum ('stripe', 'mercado_pago', 'pix', 'manual');
  end if;
  if not exists (select 1 from pg_type where typname = 'shipment_status') then
    create type shipment_status as enum ('preparing', 'shipped', 'out_for_delivery', 'delivered', 'returned');
  end if;
end $$;

-- =========================================================
-- HELPERS
-- =========================================================
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- PERFIS E CLIENTES
-- =========================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role user_role not null default 'customer',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.touch_updated_at();

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  cpf text,
  birth_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_customers_updated_at on public.customers;
create trigger trg_customers_updated_at
before update on public.customers
for each row
execute function public.touch_updated_at();

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  label text,
  recipient_name text not null,
  phone text,
  zip_code text not null,
  street text not null,
  number text not null,
  complement text,
  neighborhood text not null,
  city text not null,
  state text not null,
  country text not null default 'BR',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_addresses_updated_at on public.addresses;
create trigger trg_addresses_updated_at
before update on public.addresses
for each row
execute function public.touch_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- =========================================================
-- CATALOGO
-- =========================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_description text not null,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  original_price numeric(12,2) not null check (original_price >= 0),
  sale_price numeric(12,2) not null check (sale_price >= 0),
  is_active boolean not null default true,
  is_new boolean not null default false,
  popularity int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Compatibilidade para projetos que ja tinham uma tabela products antiga
alter table public.products add column if not exists slug text;
alter table public.products add column if not exists short_description text;
alter table public.products add column if not exists description text;
alter table public.products add column if not exists category_id uuid;
alter table public.products add column if not exists original_price numeric(12,2) default 0;
alter table public.products add column if not exists sale_price numeric(12,2) default 0;
alter table public.products add column if not exists is_active boolean not null default true;
alter table public.products add column if not exists is_new boolean not null default false;
alter table public.products add column if not exists popularity int not null default 0;
alter table public.products add column if not exists created_at timestamptz not null default now();
alter table public.products add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_products_active on public.products(is_active);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_popularity on public.products(popularity desc);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row
execute function public.touch_updated_at();

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  alt_text text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product on public.product_images(product_id, position);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size int not null check (size between 44 and 60 and size % 2 = 0),
  color text not null,
  sku text unique,
  stock_qty int not null default 0 check (stock_qty >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, size, color)
);

create index if not exists idx_variants_product on public.product_variants(product_id);
create index if not exists idx_variants_stock on public.product_variants(stock_qty);

drop trigger if exists trg_variants_updated_at on public.product_variants;
create trigger trg_variants_updated_at
before update on public.product_variants
for each row
execute function public.touch_updated_at();

-- =========================================================
-- CARRINHO
-- =========================================================
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_carts_updated_at on public.carts;
create trigger trg_carts_updated_at
before update on public.carts
for each row
execute function public.touch_updated_at();

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete restrict,
  quantity int not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

create index if not exists idx_cart_items_cart on public.cart_items(cart_id);

drop trigger if exists trg_cart_items_updated_at on public.cart_items;
create trigger trg_cart_items_updated_at
before update on public.cart_items
for each row
execute function public.touch_updated_at();

-- =========================================================
-- PEDIDOS E PAGAMENTOS
-- =========================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete restrict,
  order_number text not null unique,
  status order_status not null default 'pending_payment',
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  shipping_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  notes text,
  delivery_mode text not null default 'entrega' check (delivery_mode in ('entrega', 'retirada')),
  address_id uuid references public.addresses(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_profile on public.orders(profile_id);
create index if not exists idx_orders_status on public.orders(status);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row
execute function public.touch_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  size int,
  color text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items(order_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider payment_provider not null,
  provider_payment_id text,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'BRL',
  status payment_status not null default 'pending',
  raw_payload jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_order on public.payments(order_id);
create index if not exists idx_payments_status on public.payments(status);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
before update on public.payments
for each row
execute function public.touch_updated_at();

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  status shipment_status not null default 'preparing',
  carrier text,
  tracking_code text,
  tracking_url text,
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_shipments_updated_at on public.shipments;
create trigger trg_shipments_updated_at
before update on public.shipments
for each row
execute function public.touch_updated_at();

create table if not exists public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status shipment_status not null,
  description text not null,
  occurred_at timestamptz not null default now()
);

create index if not exists idx_shipment_events_shipment on public.shipment_events(shipment_id, occurred_at desc);

-- =========================================================
-- AUDITORIA
-- =========================================================
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- =========================================================
-- FUNCOES DE NEGOCIO
-- =========================================================
create or replace function public.generate_order_number()
returns text
language plpgsql
as $$
declare
  seq text;
begin
  seq := to_char(now(), 'YYYYMMDDHH24MISS') || '-' || substr(gen_random_uuid()::text, 1, 6);
  return 'NM-' || seq;
end;
$$;

create or replace function public.reserve_stock(p_variant_id uuid, p_qty int)
returns void
language plpgsql
security definer
as $$
declare
  current_stock int;
begin
  select stock_qty into current_stock
  from public.product_variants
  where id = p_variant_id
  for update;

  if current_stock is null then
    raise exception 'Variacao nao encontrada';
  end if;

  if p_qty <= 0 then
    raise exception 'Quantidade invalida';
  end if;

  if current_stock < p_qty then
    raise exception 'Estoque insuficiente';
  end if;

  update public.product_variants
  set stock_qty = stock_qty - p_qty
  where id = p_variant_id;
end;
$$;

-- =========================================================
-- TRIGGER AUTO PROFILE AO CRIAR USUARIO AUTH
-- =========================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'customer')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- =========================================================
-- RLS
-- =========================================================
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.shipment_events enable row level security;
alter table public.audit_logs enable row level security;

-- PERFIS
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
on public.profiles
for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- CUSTOMERS / ADDRESSES
drop policy if exists "customers_rw_own_or_admin" on public.customers;
create policy "customers_rw_own_or_admin"
on public.customers
for all
to authenticated
using (profile_id = auth.uid() or public.is_admin())
with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "addresses_rw_own_or_admin" on public.addresses;
create policy "addresses_rw_own_or_admin"
on public.addresses
for all
to authenticated
using (profile_id = auth.uid() or public.is_admin())
with check (profile_id = auth.uid() or public.is_admin());

-- CATALOGO PUBLICO
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
on public.categories
for select
to anon, authenticated
using (true);

drop policy if exists "products_public_read_active" on public.products;
create policy "products_public_read_active"
on public.products
for select
to anon, authenticated
using (is_active = true or public.is_admin());

drop policy if exists "products_admin_all" on public.products;
create policy "products_admin_all"
on public.products
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read"
on public.product_images
for select
to anon, authenticated
using (true);

drop policy if exists "product_images_admin_all" on public.product_images;
create policy "product_images_admin_all"
on public.product_images
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "product_variants_public_read" on public.product_variants;
create policy "product_variants_public_read"
on public.product_variants
for select
to anon, authenticated
using (true);

drop policy if exists "product_variants_admin_all" on public.product_variants;
create policy "product_variants_admin_all"
on public.product_variants
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- CARRINHO
drop policy if exists "carts_rw_own_or_admin" on public.carts;
create policy "carts_rw_own_or_admin"
on public.carts
for all
to authenticated
using (profile_id = auth.uid() or public.is_admin())
with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "cart_items_rw_own_or_admin" on public.cart_items;
create policy "cart_items_rw_own_or_admin"
on public.cart_items
for all
to authenticated
using (
  exists (
    select 1 from public.carts c
    where c.id = cart_id
      and (c.profile_id = auth.uid() or public.is_admin())
  )
)
with check (
  exists (
    select 1 from public.carts c
    where c.id = cart_id
      and (c.profile_id = auth.uid() or public.is_admin())
  )
);

-- PEDIDOS
drop policy if exists "orders_rw_own_or_admin" on public.orders;
create policy "orders_rw_own_or_admin"
on public.orders
for all
to authenticated
using (profile_id = auth.uid() or public.is_admin())
with check (profile_id = auth.uid() or public.is_admin());

drop policy if exists "order_items_read_own_or_admin" on public.order_items;
create policy "order_items_read_own_or_admin"
on public.order_items
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_id
      and (o.profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "order_items_admin_write" on public.order_items;
create policy "order_items_admin_write"
on public.order_items
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- PAGAMENTOS / ENVIOS
drop policy if exists "payments_read_own_or_admin" on public.payments;
create policy "payments_read_own_or_admin"
on public.payments
for select
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "payments_admin_write" on public.payments;
create policy "payments_admin_write"
on public.payments
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "shipments_read_own_or_admin" on public.shipments;
create policy "shipments_read_own_or_admin"
on public.shipments
for select
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and (o.profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "shipments_admin_write" on public.shipments;
create policy "shipments_admin_write"
on public.shipments
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "shipment_events_read_own_or_admin" on public.shipment_events;
create policy "shipment_events_read_own_or_admin"
on public.shipment_events
for select
to authenticated
using (
  exists (
    select 1
    from public.shipments s
    join public.orders o on o.id = s.order_id
    where s.id = shipment_id
      and (o.profile_id = auth.uid() or public.is_admin())
  )
);

drop policy if exists "shipment_events_admin_write" on public.shipment_events;
create policy "shipment_events_admin_write"
on public.shipment_events
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- AUDITORIA
drop policy if exists "audit_admin_only" on public.audit_logs;
create policy "audit_admin_only"
on public.audit_logs
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- =========================================================
-- STORAGE (EXECUTAR APOS CRIAR BUCKET product-images)
-- =========================================================
-- create policy "Public read product images"
-- on storage.objects for select
-- to anon, authenticated
-- using (bucket_id = 'product-images');
--
-- create policy "Admin write product images"
-- on storage.objects for all
-- to authenticated
-- using (bucket_id = 'product-images' and public.is_admin())
-- with check (bucket_id = 'product-images' and public.is_admin());
