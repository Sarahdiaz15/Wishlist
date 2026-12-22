import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'
import { descargar, urlPublica } from './producto.ts'

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export function admin(): SupabaseClient {
  const claves = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}')
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    claves.default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  )
}

/** Tipo real de la imagen según sus primeros bytes, sin fiarse de lo que diga la tienda. */
export function tipoDeImagen(datos: Uint8Array): { mime: string; extension: string } | null {
  const texto = String.fromCharCode(...datos.subarray(0, 16))
  if (texto.startsWith('\xff\xd8\xff')) return { mime: 'image/jpeg', extension: 'jpg' }
  if (texto.startsWith('\x89PNG\r\n\x1a\n')) return { mime: 'image/png', extension: 'png' }
  if (texto.startsWith('RIFF') && texto.slice(8, 12) === 'WEBP') return { mime: 'image/webp', extension: 'webp' }
  if (/^ftypavi[fs]/.test(texto.slice(4))) return { mime: 'image/avif', extension: 'avif' }
  return null
}

/** Guarda una copia de la foto, para que no desaparezca si la tienda retira el producto. */
export async function copiarFoto(sb: SupabaseClient, usuario: string, origen: string | null): Promise<string | null> {
  const u = origen && urlPublica(origen)
  if (!u) return null
  try {
    const r = await descargar(u, 5_000_000)
    if (!r?.datos || r.cortado) return null
    const tipo = tipoDeImagen(r.datos)
    if (!tipo) return null
    const ruta = `${usuario}/${crypto.randomUUID()}.${tipo.extension}`
    const { error } = await sb.storage.from('fotos').upload(ruta, r.datos, { contentType: tipo.mime, cacheControl: '31536000' })
    if (error) return null
    return sb.storage.from('fotos').getPublicUrl(ruta).data.publicUrl
  } catch {
    return null
  }
}
