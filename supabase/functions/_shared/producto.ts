// Lee los datos de un producto a partir de la página de la tienda.
// Sin dependencias, para poder probarlo también en Node (tests/producto.test.ts).

export type Producto = {
  url: string
  title: string | null
  store: string | null
  price: number | null
  reference: string | null
  image_url: string | null
}

const TIENDAS: Record<string, string> = {
  zara: 'Zara',
  zarahome: 'Zara Home',
  sephora: 'Sephora',
  bershka: 'Bershka',
  stradivarius: 'Stradivarius',
  pullandbear: 'Pull&Bear',
  massimodutti: 'Massimo Dutti',
  oysho: 'Oysho',
  lefties: 'Lefties',
  mango: 'Mango',
  hm: 'H&M',
  elcorteingles: 'El Corte Inglés',
  eltenedor: 'ElTenedor',
  thefork: 'TheFork',
  amazon: 'Amazon',
  primor: 'Primor',
  druni: 'Druni',
}

/** Primer enlace http(s) dentro de un texto. Las tiendas a veces comparten "Mira esto https://…". */
export function buscarEnlace(...textos: (string | null | undefined)[]): string | null {
  for (const t of textos) {
    const m = t?.match(/https?:\/\/[^\s<>"']+/i)
    if (m) return m[0].replace(/[).,;]+$/, '')
  }
  // Algunas tiendas, como Sephora, lo copian sin el https:// ("www.sephora.es/p/821695.html").
  for (const t of textos) {
    const m = t?.match(/(?:^|\s)((?:[\w-]+\.)+[a-z]{2,}\/[^\s<>"']+)/i)
    if (m) return `https://${m[1].replace(/[).,;]+$/, '')}`
  }
  return null
}

/** Un nombre más largo se recorta al importarlo. */
const LARGO_NOMBRE = 200

/**
 * Presentación que añade la tienda antes del nombre: "¡Hola! Haz clic en este/os
 * enlace/s para descubrir este/os producto/s: …" (Sephora) o "Mira esto: …".
 * "Hola" solo cuenta si sigue una frase así, porque también hay productos con ese nombre.
 */
const PRESENTACION =
  /^[¡!]?(?:hola\b[^:]*\b(?:enlace|link|producto|art[ií]culo)[^:]*|(?:haz clic|mira|echa|descubre|he encontrado|te comparto|check|look)\b[^:]*):\s*/i
const FRASE_SUELTA = /^[¡!]?(haz clic|mira|echa|descubre|he encontrado|te comparto|check|look)\b/i

/** El nombre que algunas tiendas copian junto al enlace ("Pocket Blush - Colorete… www.sephora.es/p/…"). */
export function nombreDelTexto(...textos: (string | null | undefined)[]): string | null {
  for (const t of textos) {
    // Cada trozo entre enlaces por separado: si vienen varios productos, vale el primero.
    for (const trozo of t?.split(/https?:\/\/\S+|(?<=^|\s)(?:[\w-]+\.)+[a-z]{2,}\/\S*/i) ?? []) {
      const nombre = trozo
        .replace(/\s+/g, ' ')
        .trim()
        .replace(PRESENTACION, '')
        .replace(/[\s:|–-]+$/, '')
      if (nombre.length >= 3 && !FRASE_SUELTA.test(nombre)) return nombre.slice(0, LARGO_NOMBRE)
    }
  }
  return null
}

/** Valida que sea una dirección web pública (evita que se use para leer redes internas). */
export function urlPublica(texto: string): URL | null {
  let u: URL
  try {
    u = new URL(texto)
  } catch {
    return null
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
  if (u.port || u.username || u.password) return null
  const h = u.hostname.toLowerCase()
  if (!h.includes('.') || h.startsWith('[') || /^[\d.]+$/.test(h)) return null
  if (/(^|\.)(localhost|local|internal|lan|home|arpa)$/.test(h)) return null
  return u
}

export function tienda(u: URL): string {
  const partes = u.hostname.toLowerCase().split('.')
  for (const p of partes) if (TIENDAS[p]) return TIENDAS[p]
  // Nombre del dominio sin subdominios ni terminación (tienda.com.es, www.tienda.es).
  const base = partes.filter((p) => !['www', 'www2', 'm', 'shop', 'es'].includes(p))
  const n = base.length > 1 ? base[0] : (base[0] ?? partes[0])
  return n.charAt(0).toUpperCase() + n.slice(1)
}

/** Lo que se puede saber solo con la dirección, aunque la tienda no deje leer la página. */
export function desdeUrl(u: URL): { title: string | null; reference: string | null } {
  const ultimo = decodeURIComponentSeguro(u.pathname.split('/').filter(Boolean).pop() ?? '').replace(/\.html?$/i, '')
  // Modelo y calidad van en la dirección: "-p02731044" en Zara y "-l05005702" en Stradivarius y otras del grupo.
  // En Bershka ese número ("-c0p231065702") es interno y no sirve como referencia.
  const m = u.hostname.includes('zara')
    ? ultimo.match(/-p0?(\d{4,5})(\d{3})$/)
    : /stradivarius|pullandbear|massimodutti|oysho|lefties/.test(u.hostname) && ultimo.match(/-l0?(\d{4,5})(\d{3})$/)
  const color = u.searchParams.get('colorId')
  const reference = !m ? null : [m[1], m[2], ...(color && /^\d{3}$/.test(color) ? [color] : [])].join('/')
  const limpio = ultimo.replace(/-?(?:c\d+)?p\d{4,}$/i, '').replace(/-l\d{8}$/, '').replace(/-\d{5,}$/, '')
  const palabras = limpio.split(/[-_]+/).filter(Boolean)
  const title =
    palabras.length >= 2 && palabras.every((p) => /^[\p{L}\d]+$/u.test(p))
      ? mayuscula(palabras.join(' ').toLowerCase())
      : null
  return { title, reference }
}

function decodeURIComponentSeguro(s: string) {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€' }
function texto(s: string): string {
  return s
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (todo, e: string) => {
      if (e[0] !== '#') return ENTIDADES[e.toLowerCase()] ?? todo
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''
    })
    .replace(/\s+/g, ' ')
    .trim()
}

/** "1.234,50 €", "39.95" o "39,95" → número. */
export function precio(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v > 0 ? v : null
  if (typeof v !== 'string') return null
  let s = v.replace(/[^\d.,]/g, '')
  if (!s) return null
  const coma = s.lastIndexOf(',')
  const punto = s.lastIndexOf('.')
  if (coma > -1 && punto > -1) s = coma > punto ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
  else if (coma > -1) s = s.replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null
}

function atributos(etiqueta: string): Record<string, string> {
  const r: Record<string, string> = {}
  for (const m of etiqueta.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    r[m[1].toLowerCase()] = texto(m[2] ?? m[3] ?? '')
  }
  return r
}

// deno-lint-ignore no-explicit-any
type Json = any

function buscarProducto(nodo: Json, nivel = 0): Json {
  if (!nodo || typeof nodo !== 'object' || nivel > 5) return null
  if (Array.isArray(nodo)) {
    for (const n of nodo) {
      const p = buscarProducto(n, nivel + 1)
      if (p) return p
    }
    return null
  }
  const tipos = [nodo['@type']].flat()
  if (tipos.includes('Product')) return nodo
  if (tipos.includes('ProductGroup')) {
    const variante = buscarProducto(nodo.hasVariant, nivel + 1) ?? {}
    return { ...variante, name: nodo.name ?? variante.name, image: variante.image ?? nodo.image }
  }
  return buscarProducto(nodo['@graph'] ?? nodo.mainEntity, nivel + 1)
}

function primeraImagen(v: Json): string | null {
  const i = Array.isArray(v) ? v[0] : v
  if (typeof i === 'string') return i
  return i?.url ?? i?.contentUrl ?? null
}

function precioOferta(ofertas: Json): number | null {
  for (const o of [ofertas].flat()) {
    if (!o) continue
    const spec = [o.priceSpecification].flat()[0]
    const p = precio(o.price) ?? precio(o.lowPrice) ?? precio(spec?.price) ?? (o.offers ? precioOferta(o.offers) : null)
    if (p) return p
  }
  return null
}

export function leerHtml(html: string, u: URL): Producto {
  const metas: Record<string, string> = {}
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = atributos(m[0])
    const clave = (a.property ?? a.name ?? a.itemprop)?.toLowerCase()
    if (clave && a.content && !metas[clave]) metas[clave] = a.content
  }

  let p: Json = null
  for (const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      p = buscarProducto(JSON.parse(m[1]))
    } catch {
      // Algunas tiendas publican JSON mal formado: se ignora.
    }
    if (p) break
  }

  const deUrl = desdeUrl(u)
  const nombre = typeof p?.name === 'string' ? texto(p.name) : null
  const og = metas['og:type']?.includes('product') || metas['product:price:amount'] ? metas['og:title'] : null
  const imagen = primeraImagen(p?.image) ?? metas['og:image'] ?? metas['twitter:image'] ?? null
  const ref = p?.mpn ?? p?.sku ?? metas['product:retailer_item_id']

  return {
    url: u.href,
    title: (nombre || (og ? limpiarTitulo(og, tienda(u)) : null) || deUrl.title)?.slice(0, LARGO_NOMBRE) ?? null,
    store: tienda(u),
    price:
      precioOferta(p?.offers) ??
      precio(metas['product:price:amount']) ??
      precio(metas['og:price:amount']) ??
      precio(metas['price']),
    reference: deUrl.reference ?? (ref ? texto(String(ref)).slice(0, 60) : null),
    image_url: imagen ? absoluta(imagen, u) : null,
  }
}

/** Quita " | Zara España" y similares del final. */
function limpiarTitulo(t: string, nombreTienda: string): string {
  const partes = t.split(/\s+[|–-]\s+/)
  while (partes.length > 1 && partes[partes.length - 1].toLowerCase().includes(nombreTienda.toLowerCase())) partes.pop()
  return partes.join(' - ').trim()
}

function absoluta(src: string, base: URL): string | null {
  try {
    const i = new URL(texto(src), base)
    if (i.protocol === 'http:') i.protocol = 'https:'
    return i.protocol === 'https:' ? i.href : null
  } catch {
    return null
  }
}

const CABECERAS = {
  'User-Agent':
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
  'Accept-Language': 'es-ES,es;q=0.9',
}

/** fetch que comprueba cada redirección y limita el tiempo y el tamaño. */
export async function descargar(inicio: URL, maxBytes: number, pedir: typeof fetch = fetch) {
  let u = inicio
  const signal = AbortSignal.timeout(10_000)
  for (let i = 0; i < 6; i++) {
    const r = await pedir(u.href, { headers: CABECERAS, redirect: 'manual', signal })
    const destino = r.headers.get('location')
    if (r.status >= 300 && r.status < 400 && destino) {
      await r.body?.cancel()
      const sig = urlPublica(new URL(destino, u).href)
      if (!sig) return null
      u = sig
      continue
    }
    if (!r.ok || !r.body) {
      await r.body?.cancel()
      return { url: u, tipo: '', datos: null }
    }
    const trozos: Uint8Array[] = []
    let total = 0
    const lector = r.body.getReader()
    for (;;) {
      const { done, value } = await lector.read()
      if (done) break
      total += value.length
      if (total > maxBytes) {
        await lector.cancel()
        break
      }
      trozos.push(value)
    }
    const datos = new Uint8Array(trozos.reduce((n, t) => n + t.length, 0))
    let pos = 0
    for (const t of trozos) {
      datos.set(t, pos)
      pos += t.length
    }
    return { url: u, tipo: r.headers.get('content-type')?.split(';')[0].trim() ?? '', datos, cortado: total > maxBytes }
  }
  return null
}

/** Lee el producto. `leido` es false si la tienda no ha dejado ver ni el precio ni la foto. */
export async function leerProducto(u: URL, pedir: typeof fetch = fetch): Promise<{ producto: Producto; leido: boolean }> {
  let final = u
  try {
    const r = await descargar(u, 4_000_000, pedir)
    if (r) final = r.url
    if (r?.datos) {
      const producto = leerHtml(new TextDecoder().decode(r.datos), final)
      if (producto.price || producto.image_url) return { producto, leido: true }
    }
  } catch {
    // Sin respuesta de la tienda: seguimos con lo que dice la dirección.
  }
  return {
    producto: { url: final.href, store: tienda(final), price: null, image_url: null, ...desdeUrl(final) },
    leido: false,
  }
}
