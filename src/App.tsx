import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { supabase, type Profile } from './lib/supabase'
import { useSession } from './lib/useSession'
import Login from './pages/Login'
import SetupProfile from './pages/SetupProfile'
import Home from './pages/Home'
import ItemForm from './pages/ItemForm'

export default function App() {
  const session = useSession()
  const [me, setMe] = useState<Profile | null | undefined>(undefined)

  useEffect(() => {
    if (!session) return
    supabase
      .from('profiles')
      .select('id, name')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data }) => setMe(data))
  }, [session])

  if (session === undefined) return <div className="center">Cargando… 🎀</div>
  if (!session) return <Login />
  if (me === undefined) return <div className="center">Cargando… 🎀</div>
  if (me === null) return <SetupProfile userId={session.user.id} onDone={setMe} />

  return (
    <Routes>
      <Route path="/" element={<Home me={me} />} />
      <Route path="/nuevo" element={<ItemForm me={me} />} />
      <Route path="/importar" element={<ItemForm me={me} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
