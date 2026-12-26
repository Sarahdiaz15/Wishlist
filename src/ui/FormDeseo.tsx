import { useState } from 'react'
import { leerPrecio, normalizarEnlace } from '../lib/formato'
import type { DatosDeseo } from '../lib/supabase'
import { Campo } from './piezas'
import { SubirFoto } from './SubirFoto'
import { Tallas } from './Tallas'

export const VACIO: DatosDeseo = {
  title: null,
  store: null,
  price: null,
  size: null,
  reference: null,
  url: null,
  image_url: null,
}

type Props = {
  usuario: string
  inicial: DatosDeseo
  textoGuardar: string
  alGuardar: (d: DatosDeseo) => Promise<unknown>
}

const enTexto = (n: number | null) => (n === null ? '' : n.toFixed(2).replace('.', ','))

/** Campos de un deseo, para añadir y para editar. Solo el nombre y el precio son obligatorios. */
export function FormDeseo({ usuario, inicial, textoGuardar, alGuardar }: Props) {
  const [titulo, setTitulo] = useState(inicial.title ?? '')
  const [precio, setPrecio] = useState(enTexto(inicial.price))
  const [foto, setFoto] = useState(inicial.image_url)
  const [tienda, setTienda] = useState(inicial.store ?? '')
  const [talla, setTalla] = useState(inicial.size)
  const [referencia, setReferencia] = useState(inicial.reference ?? '')
  const [enlace, setEnlace] = useState(inicial.url ?? '')
  const [intentado, setIntentado] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [ocupado, setOcupado] = useState(false)

  const n = leerPrecio(precio)
  const url = enlace.trim() ? normalizarEnlace(enlace) : null
  const errores = {
    titulo: titulo.trim() ? undefined : 'Falta el nombre.',
    precio: !precio.trim() ? 'Falta el precio.' : n === null ? 'Escribe solo el número, por ejemplo 39,95.' : undefined,
    enlace: enlace.trim() && !url ? 'Este enlace no es correcto.' : undefined,
  }
  const mal = Object.values(errores).filter(Boolean).length

  async function guardar() {
    setIntentado(true)
    if (mal || n === null) return
    setOcupado(true)
    await alGuardar({
      title: titulo.trim(),
      price: n,
      image_url: foto,
      store: tienda.trim() || null,
      size: talla,
      // Vacía a propósito si antes se marcó "No tiene".
      reference: referencia.trim() || (inicial.reference === '' ? '' : null),
      url,
    })
    setOcupado(false)
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        guardar()
      }}
    >
      <div className="formulario">
        <Campo
          etiqueta="Nombre del deseo"
          placeholder="Ej. Vestido midi de lino"
          maxLength={200}
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          error={intentado && errores.titulo}
        />
        <Campo
          etiqueta="Precio"
          placeholder="0,00"
          inputMode="decimal"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          error={intentado && errores.precio}
          final={<span className="unidad">€</span>}
        />
        <SubirFoto usuario={usuario} foto={foto} alCambiar={setFoto} alSubir={setSubiendo} />
        <Campo
          etiqueta="Tienda"
          opcional
          placeholder="Ej. Zara"
          maxLength={60}
          value={tienda}
          onChange={(e) => setTienda(e.target.value)}
        />
        <Tallas nombre={titulo} valor={talla} alCambiar={setTalla} opcional />
        <Campo
          etiqueta="Referencia"
          opcional
          placeholder="Ej. 2731/044/712"
          maxLength={60}
          value={referencia}
          onChange={(e) => setReferencia(e.target.value)}
        />
        <Campo
          etiqueta="Enlace"
          opcional
          placeholder="Ej. zara.com/…"
          inputMode="url"
          autoCapitalize="none"
          value={enlace}
          onChange={(e) => setEnlace(e.target.value)}
          error={intentado && errores.enlace}
        />
      </div>
      <div className="pie">
        {intentado && mal > 0 && (
          <div role="alert" className="pie-nota">
            {mal === 1 ? 'Revisa el campo marcado' : `Revisa los ${mal} campos marcados`}
          </div>
        )}
        <button className="boton" disabled={ocupado || subiendo}>
          {textoGuardar}
        </button>
      </div>
    </form>
  )
}
