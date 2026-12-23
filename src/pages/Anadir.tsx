import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useDatos } from '../lib/datos'
import { dinero, dominio, leerPrecio, mismoProducto } from '../lib/formato'
import { faltan } from '../lib/faltan'
import { leerProducto } from '../lib/leerProducto'
import type { DatosDeseo } from '../lib/supabase'
import { buscarEnlace, nombreDelTexto, tienda } from '../../supabase/functions/_shared/producto'
import { BotonVolver, Foto, Campo, Nota, Titulo } from '../ui/piezas'
import { Icono } from '../ui/Icono'
import { FormDeseo, VACIO } from '../ui/FormDeseo'
import { SubirFoto } from '../ui/SubirFoto'
import { Tallas } from '../ui/Tallas'

const nombreTienda = (url: string) => {
  try {
    return tienda(new URL(url))
  } catch {
    return 'la tienda'
  }
}

function useRepetido() {
  const { yo, deseos } = useDatos()
  return useCallback(
    (url: string) => deseos.find((d) => d.owner_id === yo.id && !d.deleted_at && mismoProducto(d.url, url)),
    [deseos, yo.id],
  )
}

const aviso = {
  ilegible: (
    <>
      <b>Este enlace no se puede leer.</b> Escribe los datos abajo.
    </>
  ),
  aMedias: (
    <>
      <b>Esta tienda no deja leer el precio ni la foto.</b> Añádelos abajo.
    </>
  ),
  noEsTienda: (
    <>
      <b>Esto no parece un enlace de una tienda.</b> Copia el enlace desde la página del producto.
    </>
  ),
}
const avisoRepetido = (d: { id: string; draft: boolean }) => (
  <>
    <b>Ya está en tu lista.</b>{' '}
    <Link to={d.draft ? `/completar/${d.id}` : `/deseo/${d.id}`}>
      <b>Ver deseo</b>
    </Link>
  </>
)

/** Botón + del menú: pegar un enlace o escribir el deseo a mano. */
export function Anadir() {
  const { yo, guardar } = useDatos()
  const navegar = useNavigate()
  const repetido = useRepetido()
  const [enlace, setEnlace] = useState('')
  const [leyendo, setLeyendo] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState<ReactNode>(null)
  const [datos, setDatos] = useState({ version: 0, valores: VACIO })
  const campo = useRef<HTMLInputElement>(null)
  const ultimo = useRef('')

  async function leer(texto: string) {
    if (!texto.trim() || leyendo || texto === ultimo.current) return
    ultimo.current = texto
    const url = buscarEnlace(texto)
    if (!url) return setMensaje(aviso.noEsTienda)
    ultimo.current = url
    setEnlace(url)
    const ya = repetido(url)
    if (ya) return setMensaje(avisoRepetido(ya))
    setMensaje(null)
    setLeyendo(url)
    const r = await leerProducto(url)
    setLeyendo(null)
    const title = r?.producto.title ?? nombreDelTexto(texto)
    setDatos((d) => ({ version: d.version + 1, valores: { ...VACIO, url, store: nombreTienda(url), ...r?.producto, title } }))
    if (!r?.leido) setMensaje(title ? aviso.aMedias : aviso.ilegible)
  }

  async function pegar() {
    try {
      const t = await navigator.clipboard.readText()
      setEnlace(t)
      ultimo.current = ''
      leer(t)
    } catch {
      // Sin permiso para leer el portapapeles: que lo pegue ella en el campo.
      campo.current?.focus()
    }
  }

  return (
    <main className="pantalla con-pie">
      <div className="barra">
        <BotonVolver a={`/lista/${yo.id}`} icono="cerrar" />
      </div>
      <Titulo fina="Nuevo" negrita="deseo" tam={36} />
      <div className="desde-tienda">
        <h2 className="seccion">Desde una tienda</h2>
        <form
          className="fila"
          onSubmit={(e) => {
            e.preventDefault()
            leer(enlace)
          }}
        >
          <div className="recuadro">
            <Icono nombre="enlace" tam={18} grosor={1.8} />
            <input
              ref={campo}
              aria-label="Enlace del producto"
              placeholder="Pega aquí el enlace"
              inputMode="url"
              autoCapitalize="none"
              autoComplete="off"
              value={enlace}
              readOnly={!!leyendo}
              onChange={(e) => setEnlace(e.target.value)}
              onPaste={(e) => {
                const t = e.clipboardData.getData('text')
                if (!enlace && t) {
                  e.preventDefault()
                  setEnlace(t)
                  leer(t)
                }
              }}
              onBlur={() => leer(enlace)}
            />
          </div>
          {!leyendo && (
            <button type="button" className="boton" onClick={pegar}>
              Pegar
            </button>
          )}
        </form>
        {leyendo ? (
          <div role="status" className="leyendo">
            Leyendo {nombreTienda(leyendo)}…
            <div className="progreso" />
          </div>
        ) : mensaje ? (
          <Nota clara>{mensaje}</Nota>
        ) : (
          'Rellenamos los datos por ti.'
        )}
      </div>
      <div className="separador">o</div>
      <h2 className="seccion">Escríbelo tú</h2>
      {leyendo ? (
        <Huecos />
      ) : (
        <FormDeseo
          key={datos.version}
          usuario={yo.id}
          inicial={datos.valores}
          textoGuardar="Guardar deseo"
          alGuardar={async (d) => {
            if ((await guardar(d)) === 'ok') navegar(`/lista/${yo.id}`, { replace: true })
          }}
        />
      )}
    </main>
  )
}

function Huecos() {
  const hueco = (nombre: string, alto: number) => (
    <div className="campo">
      <div className="campo-etiqueta">{nombre}</div>
      <div className="hueso" style={{ height: alto }} />
    </div>
  )
  return (
    <div className="formulario" aria-hidden="true">
      {hueco('Nombre del deseo', 50)}
      {hueco('Precio', 50)}
      {hueco('Foto', 130)}
      <div className="pie">
        <button className="boton" disabled>
          Guardar deseo
        </button>
      </div>
    </div>
  )
}

export function Editar() {
  const { id = '' } = useParams()
  const { yo, deseos, guardar } = useDatos()
  const navegar = useNavigate()
  const deseo = deseos.find((d) => d.id === id && d.owner_id === yo.id && !d.deleted_at)
  if (!deseo) return <Navigate to="/" replace />
  return (
    <main className="pantalla con-pie">
      <div className="barra">
        <BotonVolver a={`/deseo/${id}`} icono="cerrar" />
      </div>
      <Titulo fina="Editar" negrita="deseo" tam={36} />
      <FormDeseo
        usuario={yo.id}
        inicial={deseo}
        textoGuardar="Guardar cambios"
        alGuardar={async (d) => {
          if ((await guardar(d, id)) === 'ok') navegar(`/deseo/${id}`, { replace: true })
        }}
      />
    </main>
  )
}

/** Android: aquí llega lo que se comparte desde una tienda. */
export function Importar() {
  const { yo } = useDatos()
  const [params] = useSearchParams()
  const repetido = useRepetido()
  const url = useMemo(() => buscarEnlace(params.get('url'), params.get('text'), params.get('title')), [params])
  const [datos, setDatos] = useState<DatosDeseo | null>(null)
  const ya = url && !datos ? repetido(url) : undefined

  useEffect(() => {
    if (!url) return
    let vigente = true
    setDatos(null)
    leerProducto(url).then((r) => {
      if (!vigente) return
      const title = r?.producto.title ?? nombreDelTexto(params.get('text'), params.get('title'))
      setDatos({ ...VACIO, url, store: nombreTienda(url), ...r?.producto, title })
    })
    return () => {
      vigente = false
    }
  }, [url, params])

  if (datos) return <Completar inicial={datos} />
  return (
    <main className="pantalla con-pie">
      <div className="barra">
        <BotonVolver a={`/lista/${yo.id}`} icono="cerrar" />
      </div>
      <Titulo fina="Nuevo" negrita="deseo" tam={36} />
      <div className="desde-tienda">
        {ya ? (
          <Nota clara>{avisoRepetido(ya)}</Nota>
        ) : url ? (
          <div role="status" className="leyendo">
            Leyendo {nombreTienda(url)}…
            <div className="progreso" />
          </div>
        ) : (
          <>
            <Nota clara>{aviso.noEsTienda}</Nota>
            <Link to="/nuevo" className="boton">
              Añadir a mano
            </Link>
          </>
        )}
      </div>
      {url && !ya && <Huecos />}
    </main>
  )
}

/** iPhone: lo que ha guardado el atajo y está sin completar. */
export function CompletarPendiente() {
  const { id = '' } = useParams()
  const { yo, deseos } = useDatos()
  const deseo = deseos.find((d) => d.id === id && d.owner_id === yo.id && !d.deleted_at)
  if (!deseo) return <Navigate to="/" replace />
  // Recién completado: ya está en mi lista.
  if (!deseo.draft) return <Navigate to={`/lista/${yo.id}`} replace />
  return <Completar key={id} inicial={deseo} id={id} />
}

function Completar({ inicial, id }: { inicial: DatosDeseo; id?: string }) {
  const { yo, guardar, borrar } = useDatos()
  const navegar = useNavigate()
  const [valores, setValores] = useState(inicial)
  const [precio, setPrecio] = useState('')
  const [revisar, setRevisar] = useState(false)
  const [subiendo, setSubiendo] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  // Los campos que faltaban al abrir siguen a la vista aunque ya estén rellenos.
  const [campos] = useState(() => faltan(inicial).datos)
  const [sinFoto] = useState(!inicial.image_url)

  const poner = (d: Partial<DatosDeseo>) => setValores((v) => ({ ...v, ...d }))
  const limpio: DatosDeseo = {
    ...valores,
    title: valores.title?.trim() || null,
    reference: valores.reference === null ? null : valores.reference.trim(),
  }
  const quedan = faltan(limpio)
  const n = quedan.datos.length
  const falta = (d: (typeof campos)[number]) => quedan.datos.includes(d)

  async function terminar(d: DatosDeseo) {
    setOcupado(true)
    const r = await guardar(
      {
        title: d.title,
        store: d.store,
        price: d.price,
        size: d.size,
        reference: d.reference,
        url: d.url,
        image_url: d.image_url,
      },
      id,
    )
    setOcupado(false)
    if (r === 'ok') navegar(`/lista/${yo.id}`, { replace: true })
  }

  if (revisar) {
    return (
      <main className="pantalla con-pie">
        <div className="barra">
          <button className="redondo" style={{ border: 0 }} aria-label="Volver" onClick={() => setRevisar(false)}>
            <Icono nombre="volver" grosor={2} />
          </button>
        </div>
        <Titulo fina="Nuevo" negrita="deseo" tam={36} />
        <FormDeseo usuario={yo.id} inicial={limpio} textoGuardar="Guardar deseo" alGuardar={terminar} />
      </main>
    )
  }

  return (
    <main className="pantalla con-pie completar">
      <div className="barra">
        <BotonVolver a={id ? '/' : `/lista/${yo.id}`} icono="cerrar" />
      </div>
      <Titulo fina="Casi" negrita="listo" tam={36} />
      <div role="status" className="nota">
        <span className="bola">
          <Icono nombre={n ? 'falta' : 'hecho'} tam={16} grosor={2.2} />
        </span>
        <span>
          {!n && !valores.image_url ? (
            <>
              Solo falta la foto. <b>Puedes añadirla o guardarlo sin ella.</b>
            </>
          ) : (
            quedan.texto
          )}
        </span>
      </div>
      <div className="ficha">
        <div className="ficha-foto">
          {sinFoto ? (
            <SubirFoto
              compacta
              usuario={yo.id}
              foto={valores.image_url}
              alCambiar={(image_url) => poner({ image_url })}
              alSubir={setSubiendo}
            />
          ) : (
            <Foto src={valores.image_url} />
          )}
        </div>
        <div className="ficha-datos">
          {inicial.title && <b>{inicial.title}</b>}
          {inicial.price !== null && <strong>{dinero(inicial.price)}</strong>}
          <span>{[valores.store, valores.url && dominio(valores.url)].filter(Boolean).join(' · ')}</span>
        </div>
        <button className="ficha-editar" aria-label="Revisar todos los datos" onClick={() => setRevisar(true)}>
          <Icono nombre="lapiz" tam={18} />
        </button>
      </div>
      {(inicial.size !== null || inicial.reference !== null) && (
        <div className="filas">
          {inicial.size !== null && (
            <div>
              <span>Talla</span>
              <span>{inicial.size || 'Sin talla'}</span>
            </div>
          )}
          {inicial.reference !== null && (
            <div>
              <span>Referencia</span>
              <span>{inicial.reference || 'No tiene'}</span>
            </div>
          )}
        </div>
      )}
      <div className="formulario">
        {campos.includes('title') && (
          <Campo
            etiqueta="Nombre del deseo"
            falta={falta('title')}
            placeholder="Ej. Vestido midi de lino"
            maxLength={120}
            value={valores.title ?? ''}
            onChange={(e) => poner({ title: e.target.value })}
          />
        )}
        {campos.includes('price') && (
          <Campo
            etiqueta="Precio"
            falta={falta('price')}
            placeholder="0,00"
            inputMode="decimal"
            value={precio}
            onChange={(e) => {
              setPrecio(e.target.value)
              poner({ price: leerPrecio(e.target.value) })
            }}
            final={<span className="unidad">€</span>}
          />
        )}
        {campos.includes('size') && (
          <Tallas valor={valores.size} alCambiar={(size) => poner({ size })} falta={falta('size')} />
        )}
        {campos.includes('reference') && (
          <Campo
            etiqueta="Referencia"
            falta={falta('reference')}
            placeholder={valores.reference === '' ? 'Sin referencia' : 'Búscala en la etiqueta o en la web'}
            maxLength={60}
            value={valores.reference ?? ''}
            onChange={(e) => poner({ reference: e.target.value || null })}
            final={
              <button
                type="button"
                className="no-tiene"
                aria-pressed={valores.reference === ''}
                onClick={() => poner({ reference: valores.reference === '' ? null : '' })}
              >
                No tiene
              </button>
            }
          />
        )}
      </div>
      {id && (
        <button
          className="texto-boton descartar"
          disabled={ocupado}
          onClick={async () => {
            setOcupado(true)
            await borrar(id)
          }}
        >
          No lo quiero, borrarlo
        </button>
      )}
      <div className="pie">
        {n > 0 && <div className="pie-nota">{n === 1 ? 'Te falta 1 dato' : `Te faltan ${n} datos`}</div>}
        <button className="boton" disabled={n > 0 || subiendo || ocupado} onClick={() => terminar(limpio)}>
          Guardar deseo
        </button>
      </div>
    </main>
  )
}
