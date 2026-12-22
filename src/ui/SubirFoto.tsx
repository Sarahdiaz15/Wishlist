import { useEffect, useState, type ChangeEvent } from 'react'
import { subirFoto } from '../lib/foto'
import { Foto, MensajeError } from './piezas'
import { Icono } from './Icono'

/** Selector de archivo invisible, para meter dentro de un <label>. */
function Selector({ etiqueta, alElegir }: { etiqueta: string; alElegir: (f: File) => void }) {
  return (
    <input
      type="file"
      accept="image/*"
      className="oculto"
      aria-label={etiqueta}
      onChange={(e: ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (f) alElegir(f)
      }}
    />
  )
}

export function useSubida(usuario: string, alSubir: (url: string) => void, lado?: number) {
  const [vista, setVista] = useState<string | null>(null)
  const [error, setError] = useState('')
  useEffect(() => () => void (vista && URL.revokeObjectURL(vista)), [vista])

  async function elegir(f: File) {
    setError('')
    setVista(URL.createObjectURL(f))
    try {
      alSubir(await subirFoto(f, usuario, lado))
    } catch (e) {
      setError((e as Error).message)
    }
    setVista(null)
  }
  return { elegir, error, vista, subiendo: vista !== null }
}

type Props = {
  usuario: string
  foto: string | null
  alCambiar: (url: string | null) => void
  /** Avisa mientras sube, para no guardar el deseo a medias */
  alSubir?: (subiendo: boolean) => void
  /** Solo el recuadro, sin etiqueta (pantalla "Casi listo") */
  compacta?: boolean
}

export function SubirFoto({ usuario, foto, alCambiar, alSubir, compacta }: Props) {
  const subida = useSubida(usuario, alCambiar)
  useEffect(() => alSubir?.(subida.subiendo), [alSubir, subida.subiendo])

  const recuadro = subida.subiendo ? (
    <div className="foto-puesta" role="status">
      <img className="foto" src={subida.vista!} alt="" />
      <div className="subiendo">
        Subiendo foto…
        <div className="progreso" />
      </div>
    </div>
  ) : foto ? (
    <div className="foto-puesta">
      <Foto src={foto} />
      <div className="foto-acciones">
        <label>
          <Icono nombre="camara" tam={16} grosor={1.7} />
          Cambiar
          <Selector etiqueta="Cambiar foto" alElegir={subida.elegir} />
        </label>
        <button type="button" aria-label="Quitar foto" onClick={() => alCambiar(null)}>
          <Icono nombre="cerrar" tam={16} grosor={2} />
        </button>
      </div>
    </div>
  ) : (
    <label className={subida.error ? 'subir-foto mal' : 'subir-foto'}>
      <span>
        <Icono nombre="camara" tam={26} grosor={1.7} />
      </span>
      {subida.error ? 'Elegir otra foto' : 'Añadir foto'}
      <Selector etiqueta="Añadir foto" alElegir={subida.elegir} />
    </label>
  )

  if (compacta) return recuadro
  return (
    <div className="campo">
      <div className="campo-etiqueta">
        <span>
          Foto <span>(opcional)</span>
        </span>
      </div>
      {recuadro}
      {subida.error && <MensajeError>{subida.error}</MensajeError>}
    </div>
  )
}

export function CambiarAvatar({ elegir }: { elegir: (f: File) => void }) {
  return (
    <label className="cambiar-foto">
      <Icono nombre="camara" tam={18} />
      <Selector etiqueta="Cambiar foto" alElegir={elegir} />
    </label>
  )
}
