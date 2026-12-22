import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

let salidaVoluntaria = false

export async function cerrarSesion() {
  salidaVoluntaria = true
  await supabase.auth.signOut({ scope: 'local' })
}

type Estado = {
  /** undefined: todavía no se sabe */
  sesion: Session | null | undefined
  /** Ha llegado desde el correo de "contraseña olvidada" */
  recuperando: boolean
  /** La sesión se ha cerrado sola */
  caducada: boolean
}

export function useSesion() {
  const [estado, setEstado] = useState<Estado>({ sesion: undefined, recuperando: false, caducada: false })
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, sesion) => {
      setEstado((e) => ({
        sesion,
        recuperando: evento === 'PASSWORD_RECOVERY' || (e.recuperando && !!sesion),
        caducada: evento === 'SIGNED_OUT' ? !!e.sesion && !salidaVoluntaria : e.caducada && !sesion,
      }))
      if (evento === 'SIGNED_OUT') salidaVoluntaria = false
    })
    return () => data.subscription.unsubscribe()
  }, [])
  return { ...estado, finRecuperar: () => setEstado((e) => ({ ...e, recuperando: false })) }
}
