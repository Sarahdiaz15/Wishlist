import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Icono, type NombreIcono } from './Icono'

export function Logo({ tam = 26 }: { tam?: number }) {
  return (
    <div className="logo" style={{ fontSize: tam }}>
      <b>wish</b>nest
    </div>
  )
}

/** Fondo de acceso, arranque y Mi cuenta. */
export function Trama() {
  return (
    <div aria-hidden="true" className="trama">
      <svg viewBox="0 0 390 844" preserveAspectRatio="none">
        <path d="M-40 180C80 120 160 260 260 200S420 90 460 150" stroke="#fff" strokeWidth="26" opacity=".7" />
        <path d="M-40 200C80 140 160 280 260 220S420 110 460 170" stroke="#C1DBE8" strokeWidth="6" opacity=".8" />
        <path d="M-30 690C70 640 170 760 270 700S400 610 440 650" stroke="#fff" strokeWidth="30" opacity=".7" />
        <path d="M-30 712C70 662 170 782 270 722S400 632 440 672" stroke="#FFF1B5" strokeWidth="8" />
      </svg>
    </div>
  )
}

export function BotonVolver({ a, icono = 'volver' }: { a: string; icono?: 'volver' | 'cerrar' }) {
  // El estado recuerda sobre qué pantalla estaba abierto el panel de Mi cuenta.
  const { state } = useLocation()
  return (
    <Link to={a} state={state} aria-label={icono === 'volver' ? 'Volver' : 'Cerrar'} className="redondo">
      <Icono nombre={icono} grosor={2} />
    </Link>
  )
}

/** Título principal: una línea fina y otra en negrita. */
export function Titulo({ fina, negrita, tam = 40 }: { fina: string; negrita: string; tam?: number }) {
  return (
    <h1 className="titulo" style={{ fontSize: tam }}>
      <span>{fina}</span>
      <br />
      <b>{negrita}</b>
    </h1>
  )
}

/** Mi foto, arriba a la derecha: abre el panel de Mi cuenta sobre la pantalla en la que estoy. */
export function AccesoCuenta({ nombre, foto, tam }: { nombre: string; foto: string | null; tam?: number }) {
  const { pathname } = useLocation()
  return (
    <Link to="/cuenta" state={{ fondo: pathname }} aria-label="Mi cuenta">
      <Avatar nombre={nombre} foto={foto} tam={tam} />
    </Link>
  )
}

export function Avatar({ nombre, foto, tam = 44 }: { nombre: string; foto?: string | null; tam?: number }) {
  const [rota, setRota] = useState<string | null>(null)
  return (
    <span className="avatar" style={{ width: tam, height: tam, fontSize: tam * 0.43 }} role="img" aria-label={nombre}>
      {foto && foto !== rota ? (
        <img src={foto} alt="" referrerPolicy="no-referrer" onError={() => setRota(foto)} />
      ) : (
        nombre.charAt(0).toUpperCase()
      )}
    </span>
  )
}

/** Foto de un deseo, o el dibujo del regalo si no tiene (o si ya no se puede cargar). */
export function Foto({ src }: { src: string | null }) {
  const [rota, setRota] = useState<string | null>(null)
  if (src && src !== rota) {
    return <img className="foto" src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setRota(src)} />
  }
  return (
    <span className="foto sin-foto" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#fff" opacity=".7" />
        <g fill="none" stroke="#43302E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".55">
          <rect x="28" y="40" width="44" height="10" rx="2" />
          <path d="M32 50v20h36V50M50 40v30M50 40c-4-8-13-10-14-5s6 5 14 5c8 0 15-1 14-5s-10-3-14 5" />
        </g>
      </svg>
    </span>
  )
}

export function Nota({ children, clara = false }: { children: ReactNode; clara?: boolean }) {
  return (
    <div role="status" className={clara ? 'nota clara' : 'nota'}>
      <Icono nombre="info" tam={18} grosor={2} />
      <span>{children}</span>
    </div>
  )
}

type PropsCampo = Omit<ComponentProps<'input'>, 'id'> & {
  etiqueta: string
  opcional?: boolean
  icono?: NombreIcono
  error?: ReactNode
  /** Algo a la derecha, dentro del recuadro */
  final?: ReactNode
  /** Marca "Falta" junto a la etiqueta */
  falta?: boolean
}

export function Campo({ etiqueta, opcional, icono, error, final, falta, type, ...resto }: PropsCampo) {
  const id = useId()
  const [ver, setVer] = useState(false)
  const clave = type === 'password'
  return (
    <div className="campo">
      <div className="campo-etiqueta">
        <label htmlFor={id}>
          {etiqueta} {opcional && <span>(opcional)</span>}
        </label>
        {falta && <span className="falta">Falta</span>}
      </div>
      <div className={error || falta ? 'recuadro mal' : 'recuadro'}>
        {icono && <Icono nombre={icono} tam={18} grosor={1.7} />}
        <input
          id={id}
          type={clave && ver ? 'text' : type}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-e` : undefined}
          {...resto}
        />
        {clave && (
          <button
            type="button"
            className="ojo"
            aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onClick={() => setVer(!ver)}
          >
            <Icono nombre={ver ? 'ojoTachado' : 'ojo'} tam={18} grosor={1.7} />
          </button>
        )}
        {final}
      </div>
      {error && <MensajeError id={`${id}-e`}>{error}</MensajeError>}
    </div>
  )
}

export function MensajeError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div role="alert" id={id} className="error">
      <Icono nombre="info" tam={16} grosor={2} />
      <span>{children}</span>
    </div>
  )
}

/** Ventana que sube desde abajo para confirmar algo. */
export function Hoja({
  icono,
  titulo,
  texto,
  alCerrar,
  children,
}: {
  icono: NombreIcono
  titulo: string
  texto?: string
  alCerrar: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="hoja"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        alCerrar()
      }}
      onClick={(e) => e.target === e.currentTarget && alCerrar()}
    >
      <div>
        <span className="hoja-icono">
          <Icono nombre={icono} tam={28} grosor={1.8} />
        </span>
        <h2 id={id}>{titulo}</h2>
        {texto && <p>{texto}</p>}
        {children}
      </div>
    </dialog>
  )
}

export function Menu() {
  return (
    <nav aria-label="Menú principal" className="menu">
      <NavLink to="/" end>
        <Icono nombre="inicio" tam={24} />
        Inicio
      </NavLink>
      <Link to="/nuevo" className="menu-mas">
        <span>
          <Icono nombre="mas" tam={26} grosor={2.2} />
        </span>
        Añadir
      </Link>
      <NavLink to="/regalar">
        <Icono nombre="regaloMenu" tam={24} />
        Voy a regalar
      </NavLink>
    </nav>
  )
}

export function Vacio({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <div className="vacio">
      <Icono nombre="regalo" tam={104} grosor={1.1} />
      <h2>{titulo}</h2>
      <p>{texto}</p>
      {children}
    </div>
  )
}
