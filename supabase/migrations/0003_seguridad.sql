-- Refuerzos de la revisión de seguridad.

-- 1. Sin sesión no hay ningún permiso sobre las tablas.
revoke all on public.profiles, public.items, public.reservations, public.list_visits from anon;
-- Lo justo para la consulta diaria que evita la pausa. Los permisos por fila no le devuelven nada.
grant select (id) on public.profiles to anon;

-- 2. Con sesión solo se pueden escribir los campos que usa la app. En concreto, no se puede
--    cambiar el id de un deseo: el error que daba delataba si estaba reservado.
revoke all on public.profiles, public.items, public.reservations, public.list_visits from authenticated;

grant select on public.profiles, public.items, public.reservations, public.list_visits to authenticated;
grant update (name, avatar_url) on public.profiles to authenticated;
grant insert (id, owner_id, title, store, price, size, reference, url, image_url, draft, listed_at)
  on public.items to authenticated;
grant update (title, store, price, size, reference, url, image_url, draft, listed_at, deleted_at)
  on public.items to authenticated;
grant insert (item_id), update (keep_if_deleted), delete on public.reservations to authenticated;
grant insert, update on public.list_visits to authenticated;

-- 3. Límites que se comprueban en la base de datos, no solo en la app.
alter table public.items
  add constraint precio_razonable check (price <= 1000000),
  add constraint textos_cortos check (
    length(title) <= 300 and length(store) <= 100 and length(size) <= 50 and length(reference) <= 100
  ),
  add constraint enlace_web check (url ~* '^https?://' and length(url) <= 4000),
  add constraint foto_web check (image_url ~* '^https://' and length(image_url) <= 4000);
alter table public.profiles
  add constraint nombre_corto check (length(trim(name)) between 1 and 60),
  add constraint avatar_web check (avatar_url ~* '^(https://|/familia/)' and length(avatar_url) <= 4000);
