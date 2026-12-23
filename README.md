# Wishnest

Web instalable (PWA) para compartir listas de deseos en familia.
React, Vite y Supabase, todo en planes gratuitos.

## En local

`cp .env.example .env`, `npm install` y `npm run dev`.
Comprobaciones: `npm run build`, `npm run lint` y `npm test`.

## Puesta en marcha

1. **Base de datos:** aplicar en orden los archivos de `supabase/migrations`.
2. **Quién puede entrar:** solo se registran los emails de la tabla `family_members`. No se guardan
   en el repositorio. Se añaden desde el SQL Editor de Supabase:
   `insert into family_members (email, name) values ('correo@ejemplo.com', 'Nombre');`
3. **Funciones:** desplegar `leer-producto` y `atajo`, que están en `supabase/functions`.
4. **Acceso:** en Supabase, *Authentication*, poner la dirección de la web en *Site URL* y en
   *Redirect URLs*. El botón de Google aparece solo cuando ese proveedor está activado.
5. **Atajo de iPhone:** crear un atajo que reciba enlaces desde la hoja de compartir y haga un POST a
   `https://<proyecto>.supabase.co/functions/v1/atajo` con el JSON `{"clave": …, "enlace": …}`. La clave
   se pide al instalarlo. Muestra el texto que devuelve la función. Su enlace de iCloud va en
   `ENLACE_ATAJO`, en `src/ui/Atajo.tsx`.

## Cómo funciona

- **Fotos por defecto:** están cifradas en `public/familia`. La clave va en `family_members.photo` y solo
  la recibe quien ha entrado con su cuenta.
- **Reservas sorpresa:** los permisos de la base de datos nunca devuelven a la dueña de una lista las
  reservas de sus propios deseos.
- **Compartir en Android:** al instalar la web desde Chrome aparece en el menú de compartir y abre
  `/importar`. No se guarda nada hasta completar los datos que falten.
- **Compartir en iPhone:** el atajo guarda el deseo como pendiente y la app avisa para completarlo.
- **Tiendas que no dejan leer la página:** se rellena lo que se pueda sacar del enlace y el resto se
  escribe a mano.
- **Borrar un deseo** solo lo oculta, para poder deshacerlo y avisar a quien lo iba a regalar.
- **Supabase gratis se pausa** tras una semana sin uso. `.github/workflows/mantener-activa.yml` hace
  una consulta diaria para evitarlo.
