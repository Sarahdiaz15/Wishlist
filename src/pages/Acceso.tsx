import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { recordarSesion, supabase } from '../lib/supabase'
import { mensajeError } from '../lib/errores'
import { useAviso } from '../lib/avisos'
import { Campo, Logo, MensajeError, Nota, Titulo, Trama } from '../ui/piezas'
import { Icono, IconoGoogle } from '../ui/Icono'

type Errores = { nombre?: string; email?: string; clave?: string; clave2?: string; general?: string }

function Tarjeta({ children, alEnviar }: { children: ReactNode; alEnviar?: () => void }) {
  return (
    <main className="pantalla acceso">
      <Trama />
      <form
        className="cristal"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          alEnviar?.()
        }}
      >
        {children}
      </form>
    </main>
  )
}

const errorEmail = (email: string) =>
  !email.trim()
    ? 'Escribe tu email para continuar.'
    : /^\S+@\S+\.\S+$/.test(email.trim())
      ? undefined
      : 'Este email no es correcto.'
const errorClave = (clave: string) => (clave.length < 8 ? 'Usa al menos 8 caracteres.' : undefined)
const hayErrores = (e: Errores) => Object.values(e).some(Boolean)

/** El botón solo sale si Google está activado en Supabase. */
function ConGoogle() {
  const [activo, setActivo] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
    })
      .then((r) => r.json())
      .then((s) => setActivo(s.external?.google === true))
      .catch(() => {})
  }, [])
  if (!activo) return null
  return (
    <>
      <div className="separador">o</div>
      <button
        type="button"
        className="boton claro corto"
        onClick={async () => {
          const { error: e } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.origin },
          })
          if (e) setError(mensajeError(e))
        }}
      >
        <IconoGoogle />
        Continuar con Google
      </button>
      {error && <MensajeError>{error}</MensajeError>}
    </>
  )
}

/** Google y los correos devuelven los errores en la dirección. */
function errorDeVuelta(): string | undefined {
  const p = new URLSearchParams(window.location.hash.slice(1) || window.location.search)
  const texto = p.get('error_description')
  if (!texto) return undefined
  return p.get('error_code') === 'otp_expired'
    ? 'El enlace ha caducado. Pide uno nuevo.'
    : mensajeError({ message: texto, code: p.get('error_code') ?? undefined })
}

export function Entrar({ caducada }: { caducada: boolean }) {
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [recordar, setRecordar] = useState(true)
  const [errores, setErrores] = useState<Errores>(() => ({ general: errorDeVuelta() }))
  const [ocupado, setOcupado] = useState(false)

  async function entrar() {
    const e: Errores = { email: errorEmail(email), clave: clave ? undefined : 'Escribe tu contraseña.' }
    setErrores(e)
    if (hayErrores(e)) return
    setOcupado(true)
    recordarSesion(recordar)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: clave })
    setOcupado(false)
    if (error) setErrores(error.code === 'invalid_credentials' ? { clave: mensajeError(error) } : { general: mensajeError(error) })
  }

  return (
    <Tarjeta alEnviar={entrar}>
      <div>
        <Logo />
        <h1 className="titulo" style={{ fontSize: 40 }}>
          <b>Hola</b>
        </h1>
        <p>Entra para ver las listas de la familia.</p>
      </div>
      {caducada && (
        <Nota>
          Se ha cerrado tu sesión. <b>Vuelve a entrar.</b>
        </Nota>
      )}
      <Campo
        etiqueta="Email"
        icono="correo"
        type="email"
        placeholder="tu@email.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errores.email}
      />
      <Campo
        etiqueta="Contraseña"
        icono="candado"
        type="password"
        placeholder="Tu contraseña"
        autoComplete="current-password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        error={errores.clave}
      />
      <div className="entre">
        <label>
          <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
          Recordarme
        </label>
        <Link to="/recuperar">¿La has olvidado?</Link>
      </div>
      {errores.general && <MensajeError>{errores.general}</MensajeError>}
      <button className="boton" disabled={ocupado}>
        Entrar
      </button>
      <ConGoogle />
      <p className="centrado">
        ¿Primera vez? <Link to="/registro">Crea tu cuenta</Link>
      </p>
    </Tarjeta>
  )
}

function MiraTuCorreo({ children, pie }: { children: ReactNode; pie?: ReactNode }) {
  return (
    <Tarjeta>
      <span className="icono-correo">
        <Icono nombre="correo" tam={30} grosor={1.7} />
      </span>
      <Titulo fina="Mira tu" negrita="correo" tam={36} />
      <p>{children}</p>
      <Link to="/" className="boton">
        Volver a entrar
      </Link>
      {pie}
    </Tarjeta>
  )
}

export function CrearCuenta() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [ocupado, setOcupado] = useState(false)
  const [porConfirmar, setPorConfirmar] = useState(false)

  async function crear() {
    const e: Errores = {
      nombre: nombre.trim() ? undefined : 'Escribe tu nombre.',
      email: errorEmail(email),
      clave: errorClave(clave),
    }
    setErrores(e)
    if (hayErrores(e)) return
    setOcupado(true)
    recordarSesion(true)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: clave,
      options: { data: { name: nombre.trim() }, emailRedirectTo: window.location.origin },
    })
    setOcupado(false)
    if (error) setErrores(error.code === 'weak_password' ? { clave: mensajeError(error) } : { email: mensajeError(error) })
    // Si la cuenta ya existía, Supabase responde sin error y sin identidades.
    else if (data.user?.identities?.length === 0) setErrores({ email: mensajeError({ code: 'user_already_exists' }) })
    else if (!data.session) setPorConfirmar(true)
  }

  if (porConfirmar) {
    return (
      <MiraTuCorreo>
        Te hemos enviado un enlace a <b>{email.trim()}</b>. Ábrelo para confirmar tu cuenta y vuelve aquí para entrar.
      </MiraTuCorreo>
    )
  }
  return (
    <Tarjeta alEnviar={crear}>
      <div>
        <Logo />
        <h1 className="titulo" style={{ fontSize: 40 }}>
          Crea tu <b>cuenta</b>
        </h1>
        <p>Haz tu lista y mira las de la familia.</p>
      </div>
      <Campo
        etiqueta="Tu nombre"
        icono="persona"
        placeholder="Lucía"
        autoComplete="given-name"
        maxLength={30}
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        error={errores.nombre}
      />
      <Campo
        etiqueta="Email"
        icono="correo"
        type="email"
        placeholder="tu@email.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errores.email}
      />
      <Campo
        etiqueta="Contraseña"
        icono="candado"
        type="password"
        placeholder="Mínimo 8 caracteres"
        autoComplete="new-password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        error={errores.clave}
      />
      <button className="boton" disabled={ocupado}>
        Crear cuenta
      </button>
      <ConGoogle />
      <p className="centrado">
        ¿Ya tienes cuenta? <Link to="/">Entra</Link>
      </p>
    </Tarjeta>
  )
}

export function Recuperar() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [enviado, setEnviado] = useState(false)
  const [ocupado, setOcupado] = useState(false)

  async function enviar() {
    const e = errorEmail(email)
    setError(e)
    if (e) return
    setOcupado(true)
    const r = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin })
    setOcupado(false)
    if (r.error) setError(mensajeError(r.error))
    else setEnviado(true)
  }

  if (enviado) {
    return (
      <MiraTuCorreo
        pie={
          <button type="button" className="texto-boton" onClick={() => setEnviado(false)}>
            ¿No te llega? Revisa el correo no deseado o envíalo otra vez
          </button>
        }
      >
        Te hemos enviado un enlace a <b>{email.trim()}</b>. Ábrelo, crea tu contraseña nueva y vuelve aquí para entrar.
      </MiraTuCorreo>
    )
  }
  return (
    <Tarjeta alEnviar={enviar}>
      <Logo />
      <Titulo fina="¿La has" negrita="olvidado?" tam={36} />
      <p>Escribe tu email y te mandamos un enlace para crear una contraseña nueva.</p>
      <Campo
        etiqueta="Email"
        icono="correo"
        type="email"
        placeholder="tu@email.com"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
      />
      <button className="boton" disabled={ocupado}>
        Enviar enlace
      </button>
      <Link to="/" className="enlace">
        Volver a entrar
      </Link>
    </Tarjeta>
  )
}

/** Se abre desde el enlace del correo de "¿La has olvidado?". */
export function ClaveNueva({ alTerminar }: { alTerminar: () => void }) {
  const avisar = useAviso()
  const navegar = useNavigate()
  const [clave, setClave] = useState('')
  const [clave2, setClave2] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [ocupado, setOcupado] = useState(false)

  async function guardar() {
    const e: Errores = {
      clave: errorClave(clave),
      clave2: clave === clave2 ? undefined : 'Las dos contraseñas no son iguales.',
    }
    setErrores(e)
    if (hayErrores(e)) return
    setOcupado(true)
    const { error } = await supabase.auth.updateUser({ password: clave })
    setOcupado(false)
    if (error) return setErrores({ clave: mensajeError(error) })
    avisar('Contraseña cambiada')
    navegar('/', { replace: true })
    alTerminar()
  }

  return (
    <Tarjeta alEnviar={guardar}>
      <Logo />
      <Titulo fina="Contraseña" negrita="nueva" tam={36} />
      <Campo
        etiqueta="Nueva contraseña"
        icono="candado"
        type="password"
        placeholder="Mínimo 8 caracteres"
        autoComplete="new-password"
        value={clave}
        onChange={(e) => setClave(e.target.value)}
        error={errores.clave}
      />
      <Campo
        etiqueta="Repite la contraseña"
        icono="candado"
        type="password"
        placeholder="Escríbela otra vez"
        autoComplete="new-password"
        value={clave2}
        onChange={(e) => setClave2(e.target.value)}
        error={errores.clave2}
      />
      <button className="boton" disabled={ocupado}>
        Guardar contraseña
      </button>
    </Tarjeta>
  )
}
