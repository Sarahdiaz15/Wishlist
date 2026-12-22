const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' } as Intl.NumberFormatOptions)
export const dinero = (n: number) => euros.format(n)

export const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/** ["a", "b", "c"] → "a, b y c" */
export function unir(partes: string[], nexo: 'y' | 'o' = 'y'): string {
  if (partes.length < 2) return partes[0] ?? ''
  return `${partes.slice(0, -1).join(', ')} ${nexo} ${partes[partes.length - 1]}`
}

export function dominio(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** Añade https:// si falta. Devuelve null si no es una dirección web. */
export function normalizarEnlace(texto: string): string | null {
  const t = texto.trim()
  try {
    const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(t) ? t : `https://${t}`)
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : null
  } catch {
    return null
  }
}

/** Para saber si dos enlaces llevan al mismo producto. */
export function mismoProducto(a: string | null, b: string | null): boolean {
  if (!a || !b) return false
  try {
    const [x, y] = [new URL(a), new URL(b)]
    return x.hostname === y.hostname && x.pathname === y.pathname && x.pathname.length > 1
  } catch {
    return false
  }
}

/** Precio escrito a mano: "39,95", "39.95", "1.234,50" o "39 €". */
export function leerPrecio(texto: string): number | null {
  let t = texto.replace(/[€\s]/g, '')
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  return /^\d{1,7}(\.\d{1,2})?$/.test(t) ? Number(t) : null
}
