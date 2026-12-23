import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import { useAviso } from '../lib/avisos'
import { useDatos } from '../lib/datos'
import { mensajeError } from '../lib/errores'
import { esIphone } from '../lib/plataforma'
import { supabase } from '../lib/supabase'
import { cerrarSesion } from '../lib/useSesion'
import { BotonCopiarClave, BotonInstalarAtajo, useClave } from '../ui/Atajo'
import { Avatar, BotonVolver, Campo, Hoja, MensajeError, Nota, Titulo, Trama } from '../ui/piezas'
import { Icono, type NombreIcono } from '../ui/Icono'
import { CambiarAvatar, useSubida } from '../ui/SubirFoto'
import Inicio from './Inicio'

/** Panel lateral que se abre sobre el inicio al tocar el avatar. */
export function Cuenta() {
  const { yo } = useDatos()
  const navegar = useNavigate()
  const [saliendo, setSaliendo] = useState(false)

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('dialog[open]') && navegar('/')
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [navegar])

  const opcion = (a: string, icono: NombreIcono, texto: string) => (
    <Link to={a} className="opcion">
      <span>
        <Icono nombre={icono} grosor={1.8} />
      </span>
      <span>{texto}</span>
      <Icono nombre="derecha" tam={18} grosor={1.8} />
    </Link>
  )

  return (
    <>
      <div inert>
        <Inicio />
      </div>
      <div className="velo" onClick={() => navegar('/')} />
      <div className="panel-zona">
        <aside className="panel" aria-label="Mi cuenta">
          <Trama />
          <div className="cuenta-cabecera">
            <div className="barra-centrada">
              <span />
              <h1>
                Mi <b>cuenta</b>
              </h1>
              <BotonVolver a="/" icono="cerrar" />
            </div>
            <div className="cuenta-avatar">
              <Avatar nombre={yo.name} foto={yo.avatar_url} tam={104} />
            </div>
            <div className="cuenta-nombre">{yo.name}</div>
          </div>
          <div className="cuenta-hoja">
            {opcion('/perfil', 'persona', 'Mi perfil')}
            {opcion('/guia', 'guia', 'Cómo añadir desde las tiendas')}
            {esIphone && opcion('/atajo', 'movil', 'Atajo de iPhone')}
            <button className="boton salir" onClick={() => setSaliendo(true)}>
              <Icono nombre="salir" grosor={1.8} />
              Cerrar sesión
            </button>
          </div>
        </aside>
      </div>
      {saliendo && (
        <Hoja icono="salir" titulo="¿Cerrar sesión?" texto="Tendrás que volver a entrar." alCerrar={() => setSaliendo(false)}>
          <button
            className="boton"
            onClick={async () => {
              await cerrarSesion()
              navegar('/', { replace: true })
            }}
          >
            Sí, cerrar sesión
          </button>
          <button className="boton claro" onClick={() => setSaliendo(false)}>
            Cancelar
          </button>
        </Hoja>
      )}
    </>
  )
}

export function MiPerfil({ usuario }: { usuario: User }) {
  const { yo, recargar } = useDatos()
  const avisar = useAviso()
  const conClave = usuario.identities?.some((i) => i.provider === 'email') ?? true
  const [nombre, setNombre] = useState(yo.name)
  const [email, setEmail] = useState(usuario.email ?? '')
  const [clave, setClave] = useState('')
  const [clave2, setClave2] = useState('')
  const [errores, setErrores] = useState<{ nombre?: string; email?: string; clave?: string; clave2?: string }>({})
  const [porConfirmar, setPorConfirmar] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const subida = useSubida(
    yo.id,
    async (avatar_url) => {
      const { error } = await supabase.from('profiles').update({ avatar_url }).eq('id', yo.id)
      if (error) return avisar(mensajeError(error), { icono: 'info' })
      await recargar()
      avisar('Cambios guardados')
    },
    900,
  )

  async function guardar() {
    const nuevoEmail = email.trim().toLowerCase()
    const e = {
      nombre: nombre.trim() ? undefined : 'Escribe tu nombre.',
      email: /^\S+@\S+\.\S+$/.test(nuevoEmail) ? undefined : 'Este email no es correcto.',
      clave: clave && clave.length < 8 ? 'Usa al menos 8 caracteres.' : undefined,
      clave2: clave === clave2 ? undefined : 'Las dos contraseñas no son iguales.',
    }
    setErrores(e)
    if (Object.values(e).some(Boolean)) return
    setOcupado(true)
    try {
      if (nombre.trim() !== yo.name) {
        const { error } = await supabase.from('profiles').update({ name: nombre.trim() }).eq('id', yo.id)
        if (error) return setErrores({ nombre: mensajeError(error) })
      }
      if (clave) {
        const { error } = await supabase.auth.updateUser({ password: clave })
        if (error) return setErrores({ clave: mensajeError(error) })
        setClave('')
        setClave2('')
      }
      if (nuevoEmail !== usuario.email) {
        const { data, error } = await supabase.auth.updateUser(
          { email: nuevoEmail },
          { emailRedirectTo: window.location.origin },
        )
        if (error) return setErrores({ email: mensajeError(error) })
        if (data.user.email !== nuevoEmail) setPorConfirmar(nuevoEmail)
      }
      await recargar()
      avisar('Cambios guardados')
    } finally {
      setOcupado(false)
    }
  }

  return (
    <main className="pantalla perfil">
      <Trama />
      <div className="cuenta-cabecera">
        <div className="barra-centrada">
          <BotonVolver a="/cuenta" />
          <h1>
            Mi <b>perfil</b>
          </h1>
        </div>
        <div className="cuenta-avatar">
          <Avatar nombre={yo.name} foto={subida.vista ?? yo.avatar_url} tam={104} />
          <CambiarAvatar elegir={subida.elegir} />
        </div>
        {subida.subiendo && <span role="status">Subiendo foto…</span>}
        {subida.error && <MensajeError>{subida.error}</MensajeError>}
      </div>
      <form
        className="cuenta-hoja"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          guardar()
        }}
      >
        <Campo
          etiqueta="Nombre"
          autoComplete="given-name"
          maxLength={30}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          error={errores.nombre}
        />
        <Campo
          etiqueta="Email"
          type="email"
          autoComplete="email"
          value={email}
          readOnly={!conClave}
          onChange={(e) => setEmail(e.target.value)}
          error={errores.email}
        />
        {porConfirmar && (
          <Nota>
            Te hemos enviado un correo a <b>{porConfirmar}</b>. Ábrelo para confirmar el cambio de email.
          </Nota>
        )}
        {conClave && (
          <>
            <div className="raya" />
            <details className="desplegable">
              <summary>
                <span className="pastilla">
                  <Icono nombre="candado" grosor={1.8} />
                </span>
                <span>Cambiar contraseña</span>
                <Icono nombre="abajo" tam={18} grosor={1.8} />
              </summary>
              <div className="pila">
                <Campo
                  etiqueta="Nueva contraseña"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  error={errores.clave}
                />
                <Campo
                  etiqueta="Repite la contraseña"
                  type="password"
                  placeholder="Escríbela otra vez"
                  autoComplete="new-password"
                  value={clave2}
                  onChange={(e) => setClave2(e.target.value)}
                  error={errores.clave2}
                />
              </div>
            </details>
          </>
        )}
        <button className="boton" disabled={ocupado}>
          Guardar cambios
        </button>
      </form>
    </main>
  )
}

export function AtajoIphone() {
  const avisar = useAviso()
  const { clave, renovar } = useClave()
  const [ocupado, setOcupado] = useState(false)
  return (
    <main className="pantalla atajo">
      <div className="barra">
        <BotonVolver a="/cuenta" />
      </div>
      <Titulo fina="Atajo de" negrita="iPhone" tam={36} />
      <p className="sub">Con el atajo, Wishnest aparece al compartir desde cualquier tienda. Solo hay que hacerlo una vez.</p>
      <ol className="pasos">
        <li>
          <span aria-hidden="true">1</span>
          <div>
            <h2>Copia tu clave</h2>
            <div className="clave">
              <code>{clave ? `${clave.slice(0, 7)}·····${clave.slice(-4)}` : '·····'}</code>
              <BotonCopiarClave clave={clave}>
                <Icono nombre="copiar" tam={18} grosor={2} />
                Copiar
              </BotonCopiarClave>
            </div>
            Es lo que permite al atajo guardar los deseos en tu lista.
          </div>
        </li>
        <li>
          <span aria-hidden="true">2</span>
          <div>
            <h2>Instala el atajo</h2>
            <BotonInstalarAtajo>
              <Icono nombre="instalar" grosor={2} />
              Instalar el atajo
            </BotonInstalarAtajo>
            <span>
              Se abrirá la app Atajos. Toca <b>"Añadir atajo"</b>.
            </span>
          </div>
        </li>
        <li>
          <span aria-hidden="true">3</span>
          <div>
            <h2>Pega la clave</h2>
            <span>
              Cuando el atajo te la pida, mantén el dedo en el recuadro y toca <b>"Pegar"</b>.
            </span>
          </div>
        </li>
      </ol>
      <Nota>No compartas tu clave. Si crees que alguien la tiene, crea otra y la de antes dejará de funcionar.</Nota>
      <button
        className="boton claro corto"
        disabled={ocupado}
        onClick={async () => {
          setOcupado(true)
          avisar((await renovar()) ? 'Clave nueva creada' : 'No se ha podido crear. Inténtalo otra vez.')
          setOcupado(false)
        }}
      >
        Crear una clave nueva
      </button>
    </main>
  )
}
