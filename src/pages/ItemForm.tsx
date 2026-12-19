import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CATEGORIES, CATEGORY_LABEL, supabase, type Category, type Profile } from '../lib/supabase'

const FIELDS = {
  title: 'Nombre',
  store: 'Tienda',
  price: 'Precio',
  size: 'Talla',
  reference: 'Referencia',
  url: 'Enlace',
} as const
type Field = keyof typeof FIELDS

// El menú de compartir a veces manda la URL dentro del texto.
function findUrl(...values: (string | null)[]) {
  for (const v of values) {
    const m = v?.match(/https?:\/\/\S+/)
    if (m) return m[0]
  }
  return ''
}

function storeFromUrl(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '').split('.')[0]
    return host.charAt(0).toUpperCase() + host.slice(1)
  } catch {
    return ''
  }
}

export default function ItemForm({ me }: { me: Profile }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const shared = useMemo(() => findUrl(params.get('url'), params.get('text'), params.get('title')), [params])

  const [values, setValues] = useState<Record<Field, string>>({
    title: params.get('title') && !params.get('title')?.startsWith('http') ? params.get('title')! : '',
    store: storeFromUrl(shared),
    price: '',
    size: '',
    reference: '',
    url: shared,
  })
  const [category, setCategory] = useState<Category>('moda')
  const [missing, setMissing] = useState<Field[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (f: Field, v: string) => {
    setValues((old) => ({ ...old, [f]: v }))
    setMissing((m) => m.filter((x) => x !== f))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const empty = (Object.keys(FIELDS) as Field[]).filter((f) => !values[f].trim())
    if (empty.length) {
      setMissing(empty)
      return
    }
    setBusy(true)
    const { error } = await supabase.from('items').insert({
      owner_id: me.id,
      title: values.title.trim(),
      store: values.store.trim(),
      price: Number(values.price.replace(',', '.')),
      size: values.size.trim(),
      reference: values.reference.trim(),
      url: values.url.trim(),
      category,
    })
    setBusy(false)
    if (error) setError(error.message)
    else navigate('/')
  }

  return (
    <main className="page narrow">
      <header className="top">
        <Link to="/" className="link small">
          ← Volver
        </Link>
        <h1 className="logo">{shared ? 'Importar producto' : 'Nuevo deseo'} ✨</h1>
      </header>

      <form className="card form" onSubmit={submit} noValidate>
        {missing.length > 0 && (
          <p className="warning">
            Faltan datos para guardar: {missing.map((f) => FIELDS[f]).join(', ')}. Complétalos, porfa 💕
          </p>
        )}
        {(Object.keys(FIELDS) as Field[]).map((f) => (
          <label key={f} className={missing.includes(f) ? 'missing' : ''}>
            {FIELDS[f]}
            <input
              value={values[f]}
              onChange={(e) => set(f, e.target.value)}
              inputMode={f === 'price' ? 'decimal' : f === 'url' ? 'url' : 'text'}
              placeholder={f === 'price' ? '29,95' : ''}
            />
          </label>
        ))}
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button type="button" key={c} className={c === category ? 'chip active' : 'chip'} onClick={() => setCategory(c)}>
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>
          Guardar en mi lista
        </button>
      </form>
    </main>
  )
}
