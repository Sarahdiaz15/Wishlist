// La llama el Atajo de iPhone al compartir. No hay sesión: se identifica con la
// clave personal de cada una. Guarda el deseo como pendiente de completar.
import { buscarEnlace, leerProducto, nombreDelTexto, urlPublica } from '../_shared/producto.ts'
import { admin, copiarFoto } from '../_shared/servidor.ts'

const responder = (texto: string, status = 200) =>
  new Response(texto, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })

Deno.serve(async (req) => {
  if (req.method !== 'POST') return responder('Método no permitido', 405)
  const cuerpo = await req.json().catch(() => ({}))
  const clave = String(cuerpo.clave ?? '').trim()

  const sb = admin()
  const { data: fila } = clave.startsWith('wn_')
    ? await sb.from('shortcut_keys').select('user_id').eq('key', clave).maybeSingle()
    : { data: null }
  if (!fila) return responder('La clave no es correcta. Cópiala otra vez desde Wishnest.', 401)

  const compartido = String(cuerpo.enlace ?? '')
  const u = urlPublica(buscarEnlace(compartido) ?? '')
  if (!u) return responder('Esto no parece un enlace de una tienda.', 400)

  const { producto } = await leerProducto(u)
  producto.title ??= nombreDelTexto(compartido)

  const { data: repetido } = await sb
    .from('items')
    .select('id')
    .eq('owner_id', fila.user_id)
    .eq('url', producto.url)
    .is('deleted_at', null)
    .limit(1)
  if (repetido?.length) return responder('Ya está en tu lista.')

  producto.image_url = await copiarFoto(sb, fila.user_id, producto.image_url)
  const { error } = await sb.from('items').insert({ ...producto, owner_id: fila.user_id, draft: true })
  if (error) return responder('No se ha podido guardar. Inténtalo otra vez.', 500)
  return responder('Guardado. Abre Wishnest para completarlo.')
})
