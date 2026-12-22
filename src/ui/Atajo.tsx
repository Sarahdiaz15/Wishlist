import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useAviso } from '../lib/avisos'
import { supabase } from '../lib/supabase'

/** Enlace de iCloud del atajo. Vacío hasta que se publique desde un iPhone o un Mac. */
const ENLACE_ATAJO = (import.meta.env.VITE_ATAJO_URL as string | undefined) || null

export function useClave() {
  const [clave, setClave] = useState<string | null>(null)
  const pedir = useCallback(async (renew: boolean) => {
    const { data, error } = await supabase.rpc('my_shortcut_key', { renew })
    if (!error) setClave(data as string)
    return !error
  }, [])
  useEffect(() => void pedir(false), [pedir])
  return { clave, renovar: () => pedir(true) }
}

export function BotonCopiarClave({ clave, className, children }: { clave: string | null; className?: string; children: ReactNode }) {
  const avisar = useAviso()
  return (
    <button
      className={className}
      disabled={!clave}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(clave!)
          avisar('Clave copiada', { icono: 'copiar' })
        } catch {
          avisar('No se ha podido copiar', { icono: 'info' })
        }
      }}
    >
      {children}
    </button>
  )
}

export function BotonInstalarAtajo({ children }: { children: ReactNode }) {
  const avisar = useAviso()
  return ENLACE_ATAJO ? (
    <a href={ENLACE_ATAJO} target="_blank" rel="noreferrer" className="boton corto">
      {children}
    </a>
  ) : (
    <button className="boton corto" onClick={() => avisar('El atajo todavía no está disponible', { icono: 'info' })}>
      {children}
    </button>
  )
}
