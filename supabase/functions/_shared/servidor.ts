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

const EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

/** Guarda una copia de la foto, para que no desaparezca si la tienda retira el producto. */
export async function copiarFoto(sb: SupabaseClient, usuario: string, origen: string | null): Promise<string | null> {
  const u = origen && urlPublica(origen)
  if (!u) return null
  try {
    const r = await descargar(u, 5_000_000)
    if (!r?.datos || r.cortado || !EXTENSION[r.tipo]) return null
    const ruta = `${usuario}/${crypto.randomUUID()}.${EXTENSION[r.tipo]}`
    const { error } = await sb.storage.from('fotos').upload(ruta, r.datos, { contentType: r.tipo, cacheControl: '31536000' })
    if (error) return null
    return sb.storage.from('fotos').getPublicUrl(ruta).data.publicUrl
  } catch {
    return null
  }
}
