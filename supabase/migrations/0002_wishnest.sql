-- Wishnest: cambios de base de datos que necesita el diseño nuevo.

-- 1. Familia -----------------------------------------------------------------
-- Solo pueden registrarse los emails de esta tabla. Los emails no se guardan en
-- el repositorio: se añaden desde Supabase (ver README).
create table public.family_members (
  email text primary key check (email = lower(email)),
  name text not null,
  -- Foto por defecto, cifrada (ver src/lib/fotoFamilia.ts)
  photo text,
  profile_id uuid unique references public.profiles (id) on delete set null
);
-- Sin políticas a propósito: desde la app no se pueden leer los emails.
alter table public.family_members enable row level security;
revoke all on public.family_members from anon, authenticated;

alter table public.profiles add column avatar_url text;

create function public.check_family_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.family_members where email = lower(new.email)) then
    raise exception 'email_no_permitido';
  end if;
  return new;
end $$;
create trigger solo_familia before insert on auth.users
  for each row execute function public.check_family_email();

create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, avatar_url)
  select new.id,
         coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), f.name),
         coalesce(f.photo, new.raw_user_meta_data ->> 'avatar_url')
  from public.family_members f where f.email = lower(new.email);
  update public.family_members set profile_id = new.id where email = lower(new.email);
  return new;
end $$;
create trigger crear_perfil after insert on auth.users
  for each row execute function public.create_profile();

-- El perfil lo crea siempre el disparador.
drop policy "crear mi perfil" on public.profiles;

-- Nombre y foto de quienes todavía no tienen cuenta ("Aún no se ha unido").
create function public.pending_family() returns table (name text, photo text)
language sql stable security definer set search_path = '' as $$
  select f.name, f.photo from public.family_members f where f.profile_id is null order by f.name
$$;

-- 2. Deseos ------------------------------------------------------------------
-- size y reference: null = falta por saber, '' = no tiene.
alter table public.items
  drop column category,
  alter column title drop not null,
  alter column store drop not null,
  alter column price drop not null,
  alter column size drop not null,
  alter column reference drop not null,
  alter column url drop not null,
  add column draft boolean not null default false,
  add column listed_at timestamptz not null default now(),
  add column deleted_at timestamptz,
  add constraint deseo_completo check (draft or (title is not null and price is not null));

alter table public.reservations add column keep_if_deleted boolean not null default false;

create function public.i_reserved(p_item uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.reservations where item_id = p_item and buyer_id = (select auth.uid()))
$$;

create function public.can_reserve(p_item uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.items
    where id = p_item and owner_id <> (select auth.uid()) and not draft and deleted_at is null
  )
$$;

-- Los pendientes solo los ve su dueña. Un deseo borrado solo lo sigue viendo
-- quien lo iba a regalar.
drop policy "productos visibles" on public.items;
create policy "productos visibles" on public.items for select to authenticated using (
  owner_id = (select auth.uid())
  or (not draft and (deleted_at is null or public.i_reserved(id)))
);

-- Borrar es marcar deleted_at. Un borrado real eliminaría la reserva de la otra
-- persona sin avisarla.
drop policy "borrar mis productos" on public.items;

drop policy "reservar producto ajeno" on public.reservations;
create policy "reservar producto ajeno" on public.reservations for insert to authenticated
  with check (buyer_id = (select auth.uid()) and public.can_reserve(item_id));
create policy "editar mi reserva" on public.reservations for update to authenticated
  using (buyer_id = (select auth.uid())) with check (buyer_id = (select auth.uid()));
revoke update on public.reservations from anon, authenticated;
grant update (keep_if_deleted) on public.reservations to authenticated;

-- 3. Etiqueta "Nuevo" ----------------------------------------------------------
create table public.list_visits (
  viewer_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (viewer_id, owner_id)
);
alter table public.list_visits enable row level security;
create policy "mis visitas" on public.list_visits for all to authenticated
  using (viewer_id = (select auth.uid())) with check (viewer_id = (select auth.uid()));
grant select, insert, update on public.list_visits to authenticated;

-- 4. Clave personal del atajo de iPhone ------------------------------------------
create table public.shortcut_keys (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  key text not null unique
);
alter table public.shortcut_keys enable row level security;
revoke all on public.shortcut_keys from anon, authenticated;
grant all on public.shortcut_keys to service_role;

create function public.my_shortcut_key(renew boolean default false) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_key text := 'wn_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if renew then
    insert into public.shortcut_keys (user_id, key) values (auth.uid(), v_key)
      on conflict (user_id) do update set key = excluded.key;
  else
    insert into public.shortcut_keys (user_id, key) values (auth.uid(), v_key)
      on conflict (user_id) do nothing;
  end if;
  return (select k.key from public.shortcut_keys k where k.user_id = auth.uid());
end $$;

-- 5. Fotos -----------------------------------------------------------------------
-- Las direcciones llevan un identificador aleatorio y no se pueden listar.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

create policy "subir mis fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 6. Permisos de las funciones ------------------------------------------------------
revoke execute on function public.check_family_email(), public.create_profile() from public, anon, authenticated;
revoke execute on function public.item_owner(uuid), public.i_reserved(uuid), public.can_reserve(uuid),
  public.pending_family(), public.my_shortcut_key(boolean) from public, anon;
grant execute on function public.item_owner(uuid), public.i_reserved(uuid), public.can_reserve(uuid),
  public.pending_family(), public.my_shortcut_key(boolean) to authenticated;
