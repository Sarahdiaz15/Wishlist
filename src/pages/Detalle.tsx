import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAviso } from '../lib/avisos'
import { useDatos } from '../lib/datos'
import { dinero, unir } from '../lib/formato'
import { BotonVolver, Foto, Hoja } from '../ui/piezas'
import { Icono } from '../ui/Icono'

export default function Detalle() {
  const { id = '' } = useParams()
  const { yo, deseos, reservas, persona, otras, borrar, recuperar, reservar, anularReserva } = useDatos()
  const avisar = useAviso()
  const navegar = useNavigate()
  const [hoja, setHoja] = useState<'regalar' | 'anular' | 'borrar' | 'adelantado' | null>(null)
  const [ocupado, setOcupado] = useState(false)

  const deseo = deseos.find((d) => d.id === id)
  if (!deseo || deseo.draft) return <Navigate to="/" replace />
  // Recién borrado: vuelve a mi lista.
  if (deseo.owner_id === yo.id && deseo.deleted_at) return <Navigate to={`/lista/${yo.id}`} replace />

  const mio = deseo.owner_id === yo.id
  const duena = persona(deseo.owner_id)?.name ?? ''
  const lista = `/lista/${deseo.owner_id}`
  const reserva = reservas.find((r) => r.item_id === id)
  const loRegaloYo = reserva?.buyer_id === yo.id
  const quienRegala = reserva && !loRegaloYo ? (persona(reserva.buyer_id)?.name ?? '') : null
  const demas = otras(deseo.owner_id)
  const verbo = (uno: string, varios: string) => (demas.length === 1 ? uno : varios)

  async function hacer<T>(accion: () => Promise<T>): Promise<T> {
    setOcupado(true)
    const r = await accion()
    setOcupado(false)
    return r
  }

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto)
      avisar('Referencia copiada', { icono: 'copiar' })
    } catch {
      avisar('No se ha podido copiar', { icono: 'info' })
    }
  }

  const cerrar = () => setHoja(null)

  return (
    <main className="pantalla">
      <div className="barra junta">
        <BotonVolver a={lista} />
        {mio ? 'Mi lista' : `La lista de ${duena}`}
      </div>
      <div className="detalle-foto">
        <div>
          <Foto src={deseo.image_url} />
          {loRegaloYo && <span className="etiqueta oscura">Lo regalas tú</span>}
          {quienRegala !== null && <span className="etiqueta oscura">Lo regala {quienRegala}</span>}
          {deseo.url && /^https?:/.test(deseo.url) && (
            <span className="muesca">
              <a href={deseo.url} target="_blank" rel="noreferrer">
                <span>Ver en {deseo.store || 'la tienda'}</span>
                <Icono nombre="externo" grosor={2} />
              </a>
            </span>
          )}
        </div>
      </div>
      <h1 className="detalle-nombre">{deseo.title}</h1>
      <p className="detalle-precio">{dinero(deseo.price ?? 0)}</p>
      {(deseo.store || deseo.size || deseo.reference) && (
        <div className="filas">
          {deseo.store && (
            <div>
              <span>Tienda</span>
              <span>{deseo.store}</span>
            </div>
          )}
          {deseo.size && (
            <div>
              <span>Talla</span>
              <span>{deseo.size}</span>
            </div>
          )}
          {deseo.reference && (
            <div>
              <span>Referencia</span>
              <button
                className="copiar"
                aria-label={`Copiar referencia ${deseo.reference}`}
                onClick={() => copiar(deseo.reference!)}
              >
                {deseo.reference}
                <Icono nombre="copiar" tam={18} />
              </button>
            </div>
          )}
        </div>
      )}
      <div className="fila acciones">
        {mio ? (
          <>
            <Link to={`/deseo/${id}/editar`} className="boton">
              <Icono nombre="lapiz" />
              Editar
            </Link>
            <button className="boton claro cuadrado" aria-label="Borrar deseo" onClick={() => setHoja('borrar')}>
              <Icono nombre="papelera" />
            </button>
          </>
        ) : loRegaloYo ? (
          <button className="boton claro" onClick={() => setHoja('anular')}>
            Ya no lo regalo
          </button>
        ) : (
          !reserva && (
            <button className="boton" onClick={() => setHoja('regalar')}>
              <Icono nombre="regalo" />
              Lo regalo yo
            </button>
          )
        )}
      </div>

      {hoja === 'regalar' && (
        <Hoja
          icono="regalo"
          titulo="¿Lo regalas tú?"
          texto={
            `${duena} no lo sabrá.` +
            (demas.length
              ? ` ${unir(demas)} lo ${verbo('verá', 'verán')} como reservado para que no lo compréis ${verbo('las dos', 'más de una')}.`
              : '')
          }
          alCerrar={cerrar}
        >
          <button
            className="boton"
            disabled={ocupado}
            onClick={async () => setHoja((await hacer(() => reservar(id))) === 'adelantado' ? 'adelantado' : null)}
          >
            Sí, lo regalo yo
          </button>
          <button className="boton claro" onClick={cerrar}>
            Cancelar
          </button>
        </Hoja>
      )}
      {hoja === 'adelantado' && (
        <Hoja
          icono="regalo"
          titulo="¡Vaya! Se te ha adelantado"
          texto={quienRegala ? `${quienRegala} lo acaba de reservar.` : 'Lo acaban de reservar.'}
          alCerrar={cerrar}
        >
          <Link to={lista} replace className="boton">
            Ver la lista de {duena}
          </Link>
        </Hoja>
      )}
      {hoja === 'anular' && (
        <Hoja
          icono="regalo"
          titulo="¿Ya no lo regalas?"
          texto={demas.length && !deseo.deleted_at ? `${unir(demas)} ${verbo('podrá', 'podrán')} regalarlo.` : undefined}
          alCerrar={cerrar}
        >
          <button
            className="boton"
            disabled={ocupado}
            onClick={async () => {
              await hacer(() => anularReserva(id))
              cerrar()
            }}
          >
            Sí, ya no lo regalo
          </button>
          <button className="boton claro" onClick={cerrar}>
            Cancelar
          </button>
        </Hoja>
      )}
      {hoja === 'borrar' && (
        <Hoja icono="papelera" titulo="¿Borrar este deseo?" alCerrar={cerrar}>
          <button
            className="boton"
            disabled={ocupado}
            onClick={async () => {
              if ((await hacer(() => borrar(id))) === 'error') return cerrar()
              navegar(lista, { replace: true })
              avisar('Deseo borrado', {
                icono: 'papelera',
                accion: { texto: 'Deshacer', hacer: () => void recuperar(id) },
              })
            }}
          >
            Sí, borrarlo
          </button>
          <button className="boton claro" onClick={cerrar}>
            Cancelar
          </button>
        </Hoja>
      )}
    </main>
  )
}
