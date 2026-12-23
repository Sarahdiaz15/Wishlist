import { supabase, type Producto } from './supabase'

export type Lectura = { producto: Producto; leido: boolean }

/** Pide a la función de Supabase que lea la página de la tienda. Devuelve null si falla. */
export async function leerProducto(url: string): Promise<Lectura | null> {
  const { data, error } = await supabase.functions.invoke<Lectura>('leer-producto', { body: { url } })
  return error ? null : data
}
