import { unir } from './formato'
import type { DatosDeseo } from './supabase'

export type Dato = 'title' | 'price' | 'size' | 'reference'

const NOMBRES: Record<Dato, string> = {
  title: 'el nombre',
  price: 'el precio',
  size: 'la talla',
  reference: 'la referencia',
}

/** Datos que hay que completar a mano antes de guardar un deseo importado. */
export function faltan(d: Pick<DatosDeseo, Dato>): { datos: Dato[]; texto: string } {
  const datos: Dato[] = []
  if (!d.title) datos.push('title')
  if (d.price === null) datos.push('price')
  // '' significa "no tiene", así que ya está contestado.
  if (d.size === null) datos.push('size')
  if (d.reference === null) datos.push('reference')
  const texto = datos.length
    ? `${datos.length === 1 ? 'Falta' : 'Faltan'} ${unir(datos.map((x) => NOMBRES[x]))}.`
    : 'Ya está todo.'
  return { datos, texto }
}
