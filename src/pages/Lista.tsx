import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useDatos } from '../lib/datos'
import { cuantos, dinero } from '../lib/formato'
import { supabase, type Deseo } from '../lib/supabase'
import { AccesoCuenta, Avatar, BotonVolver, Foto, Menu, Titulo, Vacio } from '../ui/piezas'
import { Icono } from '../ui/Icono'

// Alturas de las fotos para que las dos columnas queden desiguales.
const ALTAS = [true, false, false, true, false, true]

/** Última vez que entré en la lista, para marcar lo que es nuevo desde entonces. */
function useVisitaAnterior(duena: string, yo: string) {
  const [anterior, setAnterior] = useState<string | null>(null)
  useEffect(() => {
    if (duena === yo) return
    let vigente = true
    supabase
      .from('list_visits')
      .select('seen_at')
      .eq('owner_id', duena)
      .maybeSingle()
      .then(async ({ data, error }) => {
        if (error) return
        if (vigente) setAnterior(data?.seen_at ?? null)
        await supabase
          .from('list_visits')
          .upsert({ viewer_id: yo, owner_id: duena, seen_at: new Date().toISOString() })
      })
    return () => {
      vigente = false
    }
  }, [duena, yo])
  return anterior
}

export default function Lista() {
  const { id = '' } = useParams()
  // La clave hace que al pasar de una lista a otra se empiece de cero.
  return <ListaDe key={id} id={id} />
}

function ListaDe({ id }: { id: string }) {
  const { yo, persona, listaDe } = useDatos()
  const visita = useVisitaAnterior(id, yo.id)
  const duena = persona(id)
  if (!duena) return <Navigate to="/" replace />

  const mia = id === yo.id
  const deseos = listaDe(id)
  const esNuevo = (d: Deseo) => !!visita && new Date(d.listed_at) > new Date(visita)
  const nuevos = deseos.filter(esNuevo).length
  const columna = (resto: number) =>
    deseos.map((d, i) => i % 2 === resto && <Tarjeta key={d.id} deseo={d} alta={ALTAS[i % 6]} nuevo={esNuevo(d)} />)

  return (
    <main className="pantalla con-menu lista">
      <div className="barra">
        <BotonVolver a="/" />
        <AccesoCuenta nombre={yo.name} foto={yo.avatar_url} />
      </div>
      {mia ? <Titulo fina="Mi" negrita="lista" /> : <Titulo fina="La lista de" negrita={duena.name} />}
      {deseos.length > 0 ? (
        <>
          <p className="sub">
            {cuantos(deseos.length, 'deseo', 'deseos')}
            {nuevos > 0 && (
              <>
                {' · '}
                <b>{cuantos(nuevos, 'nuevo', 'nuevos')}</b>
              </>
            )}
          </p>
          <div className="columnas">
            <div>{columna(0)}</div>
            <div>{columna(1)}</div>
          </div>
        </>
      ) : mia ? (
        <Vacio
          titulo="Tu lista está vacía"
          texto="Apunta lo que te gustaría que te regalaran, a mano o compartiéndolo desde Zara, Sephora o cualquier tienda."
        >
          <div className="pila">
            <Link to="/nuevo" className="boton">
              <Icono nombre="mas" />
              Añadir mi primer deseo
            </Link>
            <Link to="/guia" className="boton claro">
              Cómo añadir desde las tiendas
            </Link>
          </div>
        </Vacio>
      ) : (
        <Vacio
          titulo={`${duena.name} aún no ha añadido deseos`}
          texto="Cuando añada algo lo verás aquí. Mientras tanto, puedes echar un vistazo a otras listas."
        >
          <Link to="/" className="boton claro auto">
            Volver al inicio
          </Link>
        </Vacio>
      )}
      <Menu />
    </main>
  )
}

function Tarjeta({ deseo, alta, nuevo }: { deseo: Deseo; alta: boolean; nuevo: boolean }) {
  const { yo, reservas, persona } = useDatos()
  // De mis propios deseos la base de datos nunca devuelve reservas.
  const reserva = reservas.find((r) => r.item_id === deseo.id)
  const mio = reserva?.buyer_id === yo.id
  const otra = reserva && !mio ? (persona(reserva.buyer_id)?.name ?? '') : null
  const precio = dinero(deseo.price ?? 0)

  const contenido = (
    <>
      <div className="tarjeta-caja">
        <div className="tarjeta-foto">
          <Foto src={deseo.image_url} />
          {reserva ? (
            <span className="etiqueta oscura">{mio ? 'Lo regalas tú' : `Lo regala ${otra}`}</span>
          ) : (
            nuevo && <span className="etiqueta">Nuevo</span>
          )}
        </div>
        {deseo.store && <div className="tarjeta-tienda">{deseo.store}</div>}
        <div className="tarjeta-nombre">{deseo.title}</div>
        <div className={precio.length > 8 ? 'tarjeta-precio largo' : 'tarjeta-precio'}>
          <span>{precio}</span>
        </div>
      </div>
      <span className="muesca">
        {otra !== null ? (
          <Avatar nombre={otra} tam={56} />
        ) : (
          <span>
            <Icono nombre="flecha" tam={22} grosor={2} />
          </span>
        )}
      </span>
    </>
  )
  const clase = `tarjeta${alta ? ' alta' : ''}`
  return otra !== null ? (
    <div className={`${clase} apagada`} aria-disabled="true">
      {contenido}
    </div>
  ) : (
    <Link to={`/deseo/${deseo.id}`} className={clase}>
      {contenido}
    </Link>
  )
}
