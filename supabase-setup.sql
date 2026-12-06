-- Ejecuta este script en el SQL Editor de Supabase para crear tus tablas y habilitar acceso público controlado

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price numeric not null,
  "offerPrice" numeric,
  stock integer not null default 0,
  sizes jsonb not null default '["S","M","L","XL"]'::jsonb,
  featured boolean not null default false,
  description text,
  image text
);

create table if not exists public.orders (
  code text primary key,
  "createdAt" text,
  "customerName" text,
  "customerPhone" text,
  "customerAddress" text,
  "shippingCode" text,
  items jsonb,
  subtotal numeric,
  "shippingCost" numeric,
  total numeric,
  "operationCode" text,
  "receiptImage" text,
  "summaryText" text,
  status text default 'Pendiente'
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

create policy "Lectura publica productos" on public.products for select using (true);
create policy "Escritura productos" on public.products for all using (true) with check (true);

create policy "Lectura pedidos" on public.orders for select using (true);
create policy "Escritura pedidos" on public.orders for all using (true) with check (true);
