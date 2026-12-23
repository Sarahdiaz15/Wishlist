import { useRef, useState, type PointerEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDatos } from '../lib/datos'
import { faltan } from '../lib/faltan'
import { esAndroid, esIphone, estaInstalada } from '../lib/plataforma'
import type { Deseo, Persona } from '../lib/supabase'
import { Avatar, Foto, Logo, Menu } from '../ui/piezas'
import { Icono } from '../ui/Icono'

export default function Inicio() {
  const { yo, familia, pendientes } = useDatos()
  const conBanner = pendientes.length > 0 || (!estaInstalada && (esIphone || esAndroid))
  return (
    <main className={conBanner ? 'pantalla con-menu inicio con-banner' : 'pantalla con-menu inicio'}>
      <header className="barra">
        <Logo />
        <Link to="/cuenta" aria-label="Mi cuenta">
          <Avatar nombre={yo.name} foto={yo.avatar_url} tam={40} />
        </Link>
      </header>
      {pendientes.length > 0 ? <BannerPendiente deseos={pendientes} /> : conBanner && <BannerInstalar />}
      <div className="portada">
        <h1 className="titulo" style={{ fontSize: 40 }}>
          <b>Los deseos</b>
          <br />
          de la familia
        </h1>
        {!conBanner && <p className="sub">Desliza para cambiar de lista.</p>}
      </div>
      <Abanico familia={familia} yo={yo.id} />
      <Menu />
    </main>
  )
}

function BannerPendiente({ deseos }: { deseos: Deseo[] }) {
  const d = deseos[0]
  const datos = faltan(d)
  return (
    <Link to={`/completar/${d.id}`} className="banner pendiente">
      <span className="banner-icono">
        <Foto src={d.image_url} />
        <em>{deseos.length}</em>
      </span>
      <span className="banner-texto">
        <b>{deseos.length === 1 ? 'Tienes 1 deseo por completar' : `Tienes ${deseos.length} deseos por completar`}</b>
        <span>
          {[d.title, d.store].filter(Boolean).join(' · ')}. {datos.texto}
        </span>
      </span>
      <Icono nombre="derecha" tam={16} grosor={2.4} />
    </Link>
  )
}

function BannerInstalar() {
  return (
    <Link to="/guia" className="banner">
      <span className="banner-icono">
        <Icono nombre="instalar" grosor={2} />
      </span>
      <span className="banner-texto">
        <b>Instala Wishnest en tu móvil</b>
        <span>Así podrás añadir deseos desde las tiendas.</span>
      </span>
      <Icono nombre="derecha" tam={16} grosor={2.4} />
    </Link>
  )
}

/** Píxeles que hay que arrastrar para pasar una tarjeta entera. */
const PASO = 170
/** Lo que se mueve el dedo antes de contarlo como deslizar y no como toque. */
const UMBRAL = 8

/** Tarjetas de la familia. Se pasan deslizando; al tocar una se abre su lista. */
function Abanico({ familia, yo }: { familia: Persona[]; yo: string }) {
  const navegar = useNavigate()
  const [centro, setCentro] = useState(0)
  // Fracción de tarjeta arrastrada, de -1 a 1. Null cuando no hay ningún dedo encima.
  const [arrastre, setArrastre] = useState<number | null>(null)
  const gesto = useRef<{ x: number; hora: number } | null>(null)
  const deslizado = useRef(false)
  const total = familia.length
  const actual = familia[centro]

  const nombre = (p: Persona) => (p.id === yo ? 'Mi lista' : p.name)

  const pose = (i: number) => {
    // Distancia al centro, dando la vuelta: 0 delante, 1 a la derecha, -1 a la izquierda.
    let x = (((i - centro + (arrastre ?? 0)) % total) + total) % total
    if (x > total / 2) x -= total
    const lejos = Math.abs(x)
    // Pasado el lateral, la tarjeta vuelve al centro por detrás de las demás.
    const lado = lejos <= 1 ? x : Math.sign(x) * (1 - (lejos - 1) / (total / 2 - 1))
    const cerca = 1 - Math.min(lejos, 1)
    return {
      // En cualquier punto del recorrido, delante va la que está más cerca del centro.
      zIndex: Math.round(cerca * 10) + (lejos <= 1 ? 1 : 0),
      transform: `translate(calc(-50% + ${lado * 116}px), calc(-50% + ${14 * (1 - cerca)}px)) rotate(${lado * 11}deg) scale(${0.8 + 0.2 * cerca})`,
    }
  }

  function mover(e: PointerEvent<HTMLDivElement>) {
    if (!gesto.current) return
    const dx = e.clientX - gesto.current.x
    if (!deslizado.current) {
      if (Math.abs(dx) < UMBRAL) return
      deslizado.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    // Se descuenta el umbral para que la tarjeta arranque sin salto.
    setArrastre(Math.max(-1, Math.min(1, (dx - Math.sign(dx) * UMBRAL) / PASO)))
  }

  function soltar(e: PointerEvent<HTMLDivElement>) {
    if (gesto.current && deslizado.current) {
      const dx = e.clientX - gesto.current.x
      const rapido = Math.abs(dx) / (e.timeStamp - gesto.current.hora) > 0.25
      if (Math.abs(dx) > PASO / 3 || rapido) setCentro((centro - Math.sign(dx) + total) % total)
    }
    cancelar()
  }

  function cancelar() {
    gesto.current = null
    setArrastre(null)
  }

  return (
    <>
      <div
        className={arrastre === null ? 'abanico' : 'abanico arrastrando'}
        onPointerDown={(e) => {
          deslizado.current = false
          if (e.isPrimary && e.button === 0 && total > 1) gesto.current = { x: e.clientX, hora: e.timeStamp }
        }}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={cancelar}
        onPointerLeave={() => !deslizado.current && cancelar()}
        onDragStart={(e) => e.preventDefault()}
        // Al acabar de deslizar no se abre la tarjeta que queda bajo el dedo.
        onClickCapture={(e) => deslizado.current && e.detail > 0 && e.stopPropagation()}
      >
        {familia.map((p, i) => (
          <button
            key={p.id ?? p.name}
            aria-label={p.id === yo ? 'Mi lista' : `La lista de ${p.name}`}
            aria-current={i === centro || undefined}
            style={pose(i)}
            // Con teclado, la tarjeta enfocada pasa al centro.
            onFocus={(e) => e.currentTarget.matches(':focus-visible') && setCentro(i)}
            onClick={() => (p.id ? navegar(`/lista/${p.id}`) : setCentro(i))}
          >
            {p.avatar_url ? (
              <Foto src={p.avatar_url} />
            ) : (
              <span className="abanico-inicial">
                <Avatar nombre={p.name} tam={72} />
                {!p.id && 'Aún no se ha unido'}
              </span>
            )}
            <span className="abanico-nombre">
              {nombre(p)}
              {!p.id && p.avatar_url && <small>Aún no se ha unido</small>}
            </span>
          </button>
        ))}
      </div>
      {actual.id ? (
        <Link to={`/lista/${actual.id}`} className="boton auto">
          {actual.id === yo ? 'Ver mi lista' : `Ver la lista de ${actual.name}`}
        </Link>
      ) : (
        <span className="boton auto" aria-disabled="true">
          Ver la lista de {actual.name}
        </span>
      )}
    </>
  )
}
