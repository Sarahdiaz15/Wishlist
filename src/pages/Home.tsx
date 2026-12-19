import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CATEGORIES,
  CATEGORY_LABEL,
  supabase,
  type Category,
  type Item,
  type Profile,
  type Reservation,
} from '../lib/supabase'

export default function Home({ me }: { me: Profile }) {
  const [people, setPeople] = useState<Profile[]>([])
  const [ownerId, setOwnerId] = useState(me.id)
  const [items, setItems] = useState<Item[]>([])
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [category, setCategory] = useState<Category | 'todas'>('todas')

  useEffect(() => {
    supabase
      .from('profiles')
      .select('id, name')
      .order('name')
      .then(({ data }) => setPeople(data ?? []))
  }, [])

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('items')
      .select('*')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false })
    setItems(data ?? [])
    // Para la lista propia, la base de datos no devuelve ninguna reserva.
    if (ownerId === me.id) {
      setReservations([])
    } else {
      const ids = (data ?? []).map((i) => i.id)
      const { data: res } = await supabase.from('reservations').select('item_id, buyer_id').in('item_id', ids)
      setReservations(res ?? [])
    }
  }, [ownerId, me.id])

  useEffect(() => {
    load()
  }, [load])

  const nameOf = (id: string) => (id === me.id ? 'Tú' : (people.find((p) => p.id === id)?.name ?? 'Alguien'))
  const isMine = ownerId === me.id
  const visible = category === 'todas' ? items : items.filter((i) => i.category === category)

  async function reserve(itemId: string) {
    await supabase.from('reservations').insert({ item_id: itemId })
    load()
  }
  async function unreserve(itemId: string) {
    await supabase.from('reservations').delete().eq('item_id', itemId)
    load()
  }
  async function remove(itemId: string) {
    if (!window.confirm('¿Quitar este producto de tu lista?')) return
    await supabase.from('items').delete().eq('id', itemId)
    load()
  }

  return (
    <main className="page">
      <header className="top">
        <h1 className="logo">Nuestra Wishlist 🎀</h1>
        <button className="link small" onClick={() => supabase.auth.signOut()}>
          Salir
        </button>
      </header>

      <nav className="tabs">
        {[me, ...people.filter((p) => p.id !== me.id)].map((p) => (
          <button key={p.id} className={p.id === ownerId ? 'tab active' : 'tab'} onClick={() => setOwnerId(p.id)}>
            {p.id === me.id ? 'Mi lista' : p.name}
          </button>
        ))}
      </nav>

      <div className="chips">
        {(['todas', ...CATEGORIES] as const).map((c) => (
          <button key={c} className={c === category ? 'chip active' : 'chip'} onClick={() => setCategory(c)}>
            {c === 'todas' ? '💖 Todo' : CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      {visible.length === 0 && <p className="empty">Aquí todavía no hay nada 🌸</p>}

      <ul className="items">
        {visible.map((item) => {
          const r = reservations.find((x) => x.item_id === item.id)
          return (
            <li key={item.id} className={r ? 'card item reserved' : 'card item'}>
              {item.image_url && <img src={item.image_url} alt="" className="thumb" />}
              <div className="info">
                <a href={item.url} target="_blank" rel="noreferrer" className="title">
                  {item.title}
                </a>
                <p className="meta">
                  {item.store} · <strong>{Number(item.price).toFixed(2)} €</strong>
                </p>
                <p className="meta">
                  Talla {item.size} · Ref. {item.reference}
                </p>
                {isMine ? (
                  <button className="link small" onClick={() => remove(item.id)}>
                    Quitar
                  </button>
                ) : r ? (
                  <div className="reserved-row">
                    <span className="badge">{nameOf(r.buyer_id) === 'Tú' ? 'Tú comprarás esto' : `${nameOf(r.buyer_id)} comprará esto`}</span>
                    {r.buyer_id === me.id && (
                      <button className="link small" onClick={() => unreserve(item.id)}>
                        Anular
                      </button>
                    )}
                  </div>
                ) : (
                  <button className="btn small" onClick={() => reserve(item.id)}>
                    🎁 Lo compro yo
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {isMine && (
        <Link to="/nuevo" className="fab" aria-label="Añadir producto">
          +
        </Link>
      )}
    </main>
  )
}
