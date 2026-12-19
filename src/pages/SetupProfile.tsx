import { useState, type FormEvent } from 'react'
import { supabase, type Profile } from '../lib/supabase'

export default function SetupProfile({ userId, onDone }: { userId: string; onDone: (p: Profile) => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    const { data, error } = await supabase
      .from('profiles')
      .insert({ id: userId, name: name.trim() })
      .select('id, name')
      .single()
    if (error) setError(error.message)
    else onDone(data)
  }

  return (
    <main className="page narrow">
      <h1 className="logo">¡Hola! 💕</h1>
      <form className="card form" onSubmit={submit}>
        <label>
          ¿Cómo te llamas?
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Sara, Carmen, María…" />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn">Empezar</button>
      </form>
    </main>
  )
}
