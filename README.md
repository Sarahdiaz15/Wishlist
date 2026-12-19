# Nuestra Wishlist 🎀

Web instalable (PWA) para compartir wishlists entre Sara, Carmen y María.
Coste: 0 €. React + Vite + Supabase (plan gratis).

## Puesta en marcha

1. **Base de datos:** en Supabase, abre *SQL Editor → New query*, pega el contenido de
   `supabase/migrations/0001_esquema_inicial.sql` y pulsa **Run**.
2. **Local:** `cp .env.example .env`, `npm install`, `npm run dev`.
3. Cuando las tres tengáis cuenta, en Supabase desactiva nuevos registros:
   *Authentication → Sign In / Providers → Allow new users to sign up* (apagado).

## Cómo funciona

- Cada persona ve su lista (“Mi lista”) y las de las demás en pestañas.
- **Reservas sorpresa:** en la lista de otra persona, “🎁 Lo compro yo” marca el producto
  como “Carmen comprará esto”. La base de datos (RLS) nunca devuelve a la dueña las reservas
  de sus propios productos, así que su pantalla no cambia.
- **Importar:** `/importar?url=…` abre el formulario con el enlace y la tienda rellenos.
  Si falta algún dato obligatorio (nombre, tienda, precio, talla, referencia, enlace) se avisa
  y no se guarda hasta completarlo.
  - Android: al instalar la web desde Chrome aparece en el menú *Compartir* (Web Share Target).
  - iPhone: se hará con un Atajo de iOS (pendiente).

## Pendiente

- Leer precio, talla, referencia y foto automáticamente desde la URL (Supabase Edge Function).
- Atajo de iOS para el menú *Compartir*.
- Publicar gratis (Vercel / Netlify / Cloudflare Pages).
- Diseño final.
