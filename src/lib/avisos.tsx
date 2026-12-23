import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { Icono, type NombreIcono } from '../ui/Icono'

type Aviso = { id: number; texto: string; icono: NombreIcono; accion?: { texto: string; hacer: () => void } }
type Opciones = Partial<Pick<Aviso, 'icono' | 'accion'>>

const Contexto = createContext<(texto: string, opciones?: Opciones) => void>(() => {})
export const useAviso = () => useContext(Contexto)

export function Avisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const reloj = useRef<number>(undefined)

  const mostrar = useCallback((texto: string, { icono = 'hecho', accion }: Opciones = {}) => {
    clearTimeout(reloj.current)
    setAviso({ id: Date.now(), texto, icono, accion })
    // Con un botón dentro se deja un poco más de tiempo para llegar a tocarlo.
    reloj.current = window.setTimeout(() => setAviso(null), accion ? 6000 : 3000)
  }, [])

  return (
    <Contexto value={mostrar}>
      {children}
      <div role="status" className="aviso-zona">
        {aviso && (
          <div key={aviso.id} className="aviso">
            <Icono nombre={aviso.icono} tam={18} />
            <span>{aviso.texto}</span>
            {aviso.accion && (
              <button
                onClick={() => {
                  aviso.accion!.hacer()
                  setAviso(null)
                }}
              >
                {aviso.accion.texto}
              </button>
            )}
          </div>
        )}
      </div>
    </Contexto>
  )
}
