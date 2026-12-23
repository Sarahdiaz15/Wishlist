import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase, type DatosDeseo, type Deseo, type Perfil, type Persona, type Reserva } from './supabase'
import { esErrorDeRed } from './errores'
import { useAviso } from './avisos'
import { abrirFoto } from './fotoFamilia'

type Contenido = { perfiles: Perfil[]; sinUnirse: Persona[]; deseos: Deseo[]; reservas: Reserva[] }

export type Resultado = 'ok' | 'error'

type Datos = {
  yo: Perfil
  /** Yo primero y luego el resto, por orden alfabético */
  familia: Persona[]
  /** Todos los deseos visibles, incluidos los borrados que iba a regalar */
  deseos: Deseo[]
  reservas: Reserva[]
  listaDe: (id: string) => Deseo[]
  pendientes: Deseo[]
  persona: (id: string) => Persona | undefined
  /** Nombres de las demás, sin contar a la dueña de la lista ni a mí */
  otras: (duena: string) => string[]
  recargar: () => Promise<boolean>
  guardar: (datos: DatosDeseo, id?: string) => Promise<Resultado>
  borrar: (id: string) => Promise<Resultado>
  recuperar: (id: string) => Promise<Resultado>
  reservar: (id: string) => Promise<Resultado | 'adelantado'>
  anularReserva: (id: string) => Promise<Resultado>
  regalarIgual: (id: string) => Promise<Resultado>
}

const Contexto = createContext<Datos | null>(null)
export function useDatos() {
  const d = useContext(Contexto)
  if (!d) throw new Error('useDatos fuera de <ProveedorDatos>')
  return d
}

// Deseos guardados sin internet, a la espera de subirse.
type EnCola = DatosDeseo & { id: string; owner_id: string; listed_at: string; draft: false }
const COLA = 'wishnest.cola'
const leerCola = (yo: string): EnCola[] =>
  (JSON.parse(localStorage.getItem(COLA) ?? '[]') as EnCola[]).filter((d) => d.owner_id === yo)
const escribirCola = (c: EnCola[]) => localStorage.setItem(COLA, JSON.stringify(c))

async function cargar(): Promise<Contenido> {
  const [perfiles, sinUnirse, deseos, reservas] = await Promise.all([
    supabase.from('profiles').select('id, name, avatar_url').order('name'),
    supabase.rpc('pending_family'),
    supabase
      .from('items')
      .select('id, owner_id, title, store, price, size, reference, url, image_url, draft, listed_at, deleted_at')
      .order('listed_at', { ascending: false }),
    supabase.from('reservations').select('item_id, buyer_id, keep_if_deleted'),
  ])
  const error = perfiles.error ?? sinUnirse.error ?? deseos.error ?? reservas.error
  if (error) throw error
  const conFoto = <P extends Persona>(personas: P[]) =>
    Promise.all(personas.map(async (p) => ({ ...p, avatar_url: await abrirFoto(p.avatar_url) })))
  return {
    perfiles: await conFoto(perfiles.data! as Perfil[]),
    sinUnirse: await conFoto(
      (sinUnirse.data as { name: string; photo: string | null }[]).map((p) => ({
        id: null,
        name: p.name,
        avatar_url: p.photo,
      })),
    ),
    deseos: deseos.data!,
    reservas: reservas.data!,
  }
}

export function ProveedorDatos({
  usuario,
  cargando,
  fallo,
  children,
}: {
  usuario: string
  cargando: ReactNode
  fallo: (sinInternet: boolean, reintentar: () => void) => ReactNode
  children: ReactNode
}) {
  const avisar = useAviso()
  const [contenido, setContenido] = useState<Contenido | null>(null)
  const [error, setError] = useState<'red' | 'otro' | null>(null)
  const [cola, setCola] = useState(() => leerCola(usuario))
  const peticion = useRef(0)
  const subiendo = useRef(false)

  const recargar = useCallback(async () => {
    const n = ++peticion.current
    try {
      const c = await cargar()
      // Si mientras tanto se ha pedido otra carga, vale la más reciente.
      if (n === peticion.current) {
        setContenido(c)
        setError(null)
      }
      return true
    } catch (e) {
      if (n === peticion.current) setError(esErrorDeRed(e as Error) ? 'red' : 'otro')
      return false
    }
  }, [])

  const subirCola = useCallback(async () => {
    if (subiendo.current) return
    subiendo.current = true
    try {
      for (const d of leerCola(usuario)) {
        const { error: e } = await supabase.from('items').insert(d)
        // 23505: ya se había guardado en un intento anterior.
        if (e && e.code !== '23505') break
        escribirCola(leerCola(usuario).filter((x) => x.id !== d.id))
      }
    } finally {
      subiendo.current = false
    }
  }, [usuario])

  useEffect(() => {
    const sincronizar = async () => {
      if (document.visibilityState === 'hidden') return
      if (navigator.onLine) await subirCola()
      if (await recargar()) setCola(leerCola(usuario))
    }
    sincronizar()
    document.addEventListener('visibilitychange', sincronizar)
    window.addEventListener('online', sincronizar)
    return () => {
      document.removeEventListener('visibilitychange', sincronizar)
      window.removeEventListener('online', sincronizar)
    }
  }, [recargar, subirCola, usuario])

  const datos = useMemo<Datos | null>(() => {
    const yo = contenido?.perfiles.find((p) => p.id === usuario)
    if (!contenido || !yo) return null
    const deseos: Deseo[] = [
      ...cola.filter((c) => !contenido.deseos.some((d) => d.id === c.id)).map((c) => ({ ...c, deleted_at: null })),
      ...contenido.deseos,
    ]
    const familia: Persona[] = [
      yo,
      ...[
        ...contenido.perfiles.filter((p) => p.id !== usuario),
        ...contenido.sinUnirse,
      ].sort((a, b) => a.name.localeCompare(b.name, 'es')),
    ]

    const terminar = async (e: { message: string } | null): Promise<Resultado> => {
      await recargar()
      if (!e) return 'ok'
      avisar(
        esErrorDeRed(e) ? 'Sin conexión. Inténtalo cuando vuelva internet.' : 'No se ha podido guardar. Inténtalo otra vez.',
        { icono: esErrorDeRed(e) ? 'sinred' : 'info' },
      )
      return 'error'
    }

    return {
      yo,
      familia,
      deseos,
      reservas: contenido.reservas,
      listaDe: (id) => deseos.filter((d) => d.owner_id === id && !d.draft && !d.deleted_at),
      pendientes: deseos.filter((d) => d.owner_id === usuario && d.draft && !d.deleted_at),
      persona: (id) => familia.find((p) => p.id === id),
      otras: (duena) => familia.filter((p) => p.id !== duena && p.id !== usuario).map((p) => p.name),
      recargar,

      guardar: async (valores, id) => {
        if (id) {
          const pendiente = deseos.find((d) => d.id === id)?.draft
          const cambios = pendiente ? { ...valores, draft: false, listed_at: new Date().toISOString() } : valores
          const r = await supabase.from('items').update(cambios).eq('id', id)
          const fin = await terminar(r.error)
          if (fin === 'ok') avisar(pendiente ? 'Guardado en tu lista' : 'Cambios guardados')
          return fin
        }
        const nuevo: EnCola = {
          ...valores,
          id: crypto.randomUUID(),
          owner_id: usuario,
          listed_at: new Date().toISOString(),
          draft: false,
        }
        const r = navigator.onLine ? await supabase.from('items').insert(nuevo) : { error: { message: 'Failed to fetch' } }
        if (r.error && esErrorDeRed(r.error)) {
          const c = [...leerCola(usuario), nuevo]
          escribirCola(c)
          setCola(c)
          avisar('Sin conexión. Se guardará cuando vuelva internet.', { icono: 'sinred' })
          return 'ok'
        }
        const fin = await terminar(r.error)
        if (fin === 'ok') avisar('Guardado en tu lista')
        return fin
      },
      borrar: async (id) =>
        terminar((await supabase.from('items').update({ deleted_at: new Date().toISOString() }).eq('id', id)).error),
      recuperar: async (id) => terminar((await supabase.from('items').update({ deleted_at: null }).eq('id', id)).error),
      reservar: async (id) => {
        const { error: e } = await supabase.from('reservations').insert({ item_id: id })
        if (e?.code === '23505') {
          await recargar()
          return 'adelantado'
        }
        return terminar(e)
      },
      anularReserva: async (id) =>
        terminar((await supabase.from('reservations').delete().eq('item_id', id).eq('buyer_id', usuario)).error),
      regalarIgual: async (id) =>
        terminar(
          (await supabase.from('reservations').update({ keep_if_deleted: true }).eq('item_id', id).eq('buyer_id', usuario))
            .error,
        ),
    }
  }, [contenido, cola, usuario, recargar, avisar])

  if (datos) return <Contexto value={datos}>{children}</Contexto>
  if (error || contenido) return fallo(error === 'red', () => (setError(null), setContenido(null), void recargar()))
  return cargando
}
