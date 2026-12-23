// La app la llama al pegar o compartir un enlace. Exige sesión iniciada.
import { buscarEnlace, leerProducto, urlPublica } from '../_shared/producto.ts'
import { admin, copiarFoto, cors } from '../_shared/servidor.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  const sb = admin()
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '') ?? ''
  const { data } = await sb.auth.getUser(token)
  if (!data.user) return Response.json({ error: 'sin_sesion' }, { status: 401, headers: cors })

  const cuerpo = await req.json().catch(() => ({}))
  const u = urlPublica(buscarEnlace(String(cuerpo.url ?? '')) ?? '')
  if (!u) return Response.json({ error: 'enlace_no_valido' }, { status: 400, headers: cors })

  const { producto, leido } = await leerProducto(u)
  producto.image_url = await copiarFoto(sb, data.user.id, producto.image_url)
  return Response.json({ producto, leido }, { headers: cors })
})
