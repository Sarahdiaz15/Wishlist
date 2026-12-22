import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string

// "Recordarme": con la casilla quitada, la sesión se olvida al cerrar la app.
const NO_RECORDAR = 'wishnest.no-recordar'
export function recordarSesion(si: boolean) {
  if (si) localStorage.removeItem(NO_RECORDAR)
  else localStorage.setItem(NO_RECORDAR, '1')
}
const almacen = {
  getItem: (k: string) => sessionStorage.getItem(k) ?? localStorage.getItem(k),
  setItem: (k: string, v: string) => {
    const temporal = localStorage.getItem(NO_RECORDAR) === '1'
    ;(temporal ? localStorage : sessionStorage).removeItem(k)
    ;(temporal ? sessionStorage : localStorage).setItem(k, v)
  },
  removeItem: (k: string) => {
    sessionStorage.removeItem(k)
    localStorage.removeItem(k)
  },
}

export const supabase = createClient(url, key, { auth: { storage: almacen } })

export type Perfil = { id: string; name: string; avatar_url: string | null }

/** Alguien de la familia. Sin id: todavía no ha creado su cuenta. */
export type Persona = { id: string | null; name: string; avatar_url: string | null }

export type Deseo = {
  id: string
  owner_id: string
  title: string | null
  store: string | null
  price: number | null
  /** null = no se sabe, '' = no tiene */
  size: string | null
  /** null = no se sabe, '' = no tiene */
  reference: string | null
  url: string | null
  image_url: string | null
  draft: boolean
  listed_at: string
  deleted_at: string | null
}

export type DatosDeseo = Pick<Deseo, 'title' | 'store' | 'price' | 'size' | 'reference' | 'url' | 'image_url'>

export type Reserva = { item_id: string; buyer_id: string; keep_if_deleted: boolean }

export type Producto = Omit<DatosDeseo, 'size'>
