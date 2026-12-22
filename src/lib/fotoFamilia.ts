// Las fotos que salen por defecto van cifradas en public/familia, porque los archivos
// de la web los puede abrir cualquiera. La clave está en la base de datos, detrás de "#",
// y solo la recibe quien ha entrado con su cuenta.
const abiertas = new Map<string, Promise<string | null>>()

const bytes = (texto: string) =>
  Uint8Array.from(atob(texto.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function descifrar(ruta: string, clave: string): Promise<string | null> {
  const r = await fetch(ruta)
  if (!r.ok) return null
  const datos = await r.arrayBuffer()
  const llave = await crypto.subtle.importKey('raw', bytes(clave), 'AES-GCM', false, ['decrypt'])
  const jpg = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: datos.slice(0, 12) }, llave, datos.slice(12))
  return URL.createObjectURL(new Blob([jpg], { type: 'image/jpeg' }))
}

/** Dirección que se puede mostrar. Las fotos normales se devuelven igual. */
export function abrirFoto(url: string | null): Promise<string | null> {
  const [ruta, clave] = url?.split('#') ?? []
  if (!url || !clave || !ruta.startsWith('/familia/')) return Promise.resolve(url)
  let foto = abiertas.get(url)
  if (!foto) {
    foto = descifrar(ruta, clave).catch(() => null)
    abiertas.set(url, foto)
    // Si ha fallado, se vuelve a intentar en la próxima carga.
    foto.then((f) => f ?? abiertas.delete(url))
  }
  return foto
}
