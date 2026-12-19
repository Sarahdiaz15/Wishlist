-- Esquema inicial de la wishlist.
-- Ejecutar una vez en Supabase: SQL Editor > New query > pegar > Run.

-- Perfiles: una fila por persona (Sara, Carmen, María).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

-- Productos de cada wishlist.
create table public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  title text not null,
  store text not null,
  price numeric(10, 2) not null check (price >= 0),
  currency text not null default 'EUR',
  size text not null,
  reference text not null,
  url text not null,
  image_url text,
  category text not null default 'moda'
    check (category in ('moda', 'belleza', 'experiencias', 'skincare')),
  created_at timestamptz not null default now()
);
create index items_owner_idx on public.items (owner_id);

-- Reservas sorpresa: quién va a comprar cada producto.
-- La dueña del producto NUNCA puede leer esta tabla para sus propios productos.
create table public.reservations (
  item_id uuid primary key references public.items (id) on delete cascade,
  buyer_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now()
);

-- Función auxiliar: dueña de un producto (security definer para evitar recursión de RLS).
create function public.item_owner(p_item uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select owner_id from public.items where id = p_item
$$;

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.reservations enable row level security;

-- Perfiles: todas ven a todas; cada una edita el suyo.
create policy "perfiles visibles" on public.profiles for select to authenticated using (true);
create policy "crear mi perfil" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "editar mi perfil" on public.profiles for update to authenticated using (id = auth.uid());

-- Productos: todas ven todas las listas; cada una solo toca los suyos.
create policy "productos visibles" on public.items for select to authenticated using (true);
create policy "crear mis productos" on public.items for insert to authenticated with check (owner_id = auth.uid());
create policy "editar mis productos" on public.items for update to authenticated using (owner_id = auth.uid());
create policy "borrar mis productos" on public.items for delete to authenticated using (owner_id = auth.uid());

-- Reservas: solo visibles para quien NO es la dueña del producto.
create policy "ver reservas ajenas" on public.reservations for select to authenticated
  using (public.item_owner(item_id) <> auth.uid());
create policy "reservar producto ajeno" on public.reservations for insert to authenticated
  with check (buyer_id = auth.uid() and public.item_owner(item_id) <> auth.uid());
create policy "anular mi reserva" on public.reservations for delete to authenticated
  using (buyer_id = auth.uid());
