import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDatos } from '../lib/datos'
import { cuantos, dinero, unir } from '../lib/formato'
import type { Deseo } from '../lib/supabase'
import { Avatar, Foto, Menu, Nota, Titulo, Vacio } from '../ui/piezas'
import { Icono } from '../ui/Icono'

export default function Regalar() {
  const { yo, familia, deseos, reservas } = useDatos()
  const mias = new Map(reservas.filter((r) => r.buyer_id === yo.id).map((r) => [r.item_id, r]))
  const regalos = deseos.filter((d) => mias.has(d.id))
  const demas = familia.slice(1).map((p) => p.name)

  return (
    <main className="pantalla con-menu regalar">
      <Titulo fina="Voy a" negrita="regalar" />
      {regalos.length === 0 ? (
        <Vacio
          titulo="Aún no has elegido ningún regalo"
          texto={`Toca "Lo regalo yo" en la lista de ${unir(demas, 'o').replace(' o ', ' o de ') || 'alguien'} y saldrá aquí.`}
        >
          <Link to="/" className="boton auto">
            Ver las listas
          </Link>
        </Vacio>
      ) : (
        <>
          <p className="sub">Quien recibe el regalo no ve nada de esto.</p>
          <p className="resumen">
            {cuantos(regalos.length, 'regalo', 'regalos')} · {dinero(regalos.reduce((t, d) => t + (d.price ?? 0), 0))}
          </p>
          <div className="grupos">
            {familia.map((p) => {
              const suyos = regalos.filter((d) => d.owner_id === p.id)
              if (!suyos.length) return null
              return (
                <section key={p.id}>
                  <div className="grupo-cabecera">
                    <Avatar nombre={p.name} foto={p.avatar_url} tam={34} />
                    <h2 className="seccion">Para {p.name}</h2>
                    <span>{cuantos(suyos.length, 'regalo', 'regalos')}</span>
                  </div>
                  {suyos.map((d) => (
                    <Regalo key={d.id} deseo={d} duena={p.name} quitado={!!d.deleted_at && !mias.get(d.id)!.keep_if_deleted} />
                  ))}
                </section>
              )
            })}
          </div>
        </>
      )}
      <Menu />
    </main>
  )
}

function Regalo({ deseo, duena, quitado }: { deseo: Deseo; duena: string; quitado: boolean }) {
  const { anularReserva, regalarIgual } = useDatos()
  const [ocupado, setOcupado] = useState(false)
  const hacer = async (accion: (id: string) => Promise<unknown>) => {
    setOcupado(true)
    await accion(deseo.id)
    setOcupado(false)
  }
  const fila = (
    <>
      <span className="regalo-foto">
        <Foto src={deseo.image_url} />
      </span>
      <span className="regalo-datos">
        <b>{deseo.title}</b>
        {deseo.store}
        <strong className={quitado ? 'tachado' : undefined}>{dinero(deseo.price ?? 0)}</strong>
      </span>
    </>
  )
  if (!quitado) {
    return (
      <Link to={`/deseo/${deseo.id}`} className="regalo regalo-fila">
        {fila}
        <span className="regalo-flecha">
          <Icono nombre="flecha" grosor={2} />
        </span>
      </Link>
    )
  }
  return (
    <div className="regalo apagada">
      <div className="regalo-fila">{fila}</div>
      <div className="regalo-aviso">
        <Nota>
          <b>{duena} lo ha quitado de su lista.</b> Si ya lo tienes, puedes regalárselo igualmente.
        </Nota>
        <div className="fila">
          <button className="boton claro" disabled={ocupado} onClick={() => hacer(regalarIgual)}>
            Lo regalo igual
          </button>
          <button className="boton" disabled={ocupado} onClick={() => hacer(anularReserva)}>
            Quitar
          </button>
        </div>
      </div>
    </div>
  )
}
