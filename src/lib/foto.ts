import { supabase } from './supabase'

const MAX_BYTES = 5 * 1024 * 1024
export const ERROR_GRANDE = 'La foto es demasiado grande. Prueba con otra de menos de 5 MB.'
const ERROR_ABRIR = 'No se puede abrir esta foto. Prueba con otra.'
const ERROR_SUBIR = 'No se ha podido subir la foto. Inténtalo otra vez.'

/** Reduce la foto en el propio móvil y la sube. Lanza un Error con el mensaje para la usuaria. */
export async function subirFoto(archivo: File, usuario: string, lado = 1400): Promise<string> {
  let imagen: ImageBitmap
  try {
    imagen = await createImageBitmap(archivo)
  } catch {
    throw new Error(ERROR_ABRIR)
  }
  const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(imagen.width * escala)
  lienzo.height = Math.round(imagen.height * escala)
  const c = lienzo.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, lienzo.width, lienzo.height)
  c.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
  imagen.close()
  const jpg = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', 0.85))
  if (!jpg) throw new Error(ERROR_ABRIR)
  if (jpg.size > MAX_BYTES) throw new Error(ERROR_GRANDE)

  const ruta = `${usuario}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage
    .from('fotos')
    .upload(ruta, jpg, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) throw new Error(ERROR_SUBIR)
  return supabase.storage.from('fotos').getPublicUrl(ruta).data.publicUrl
}
