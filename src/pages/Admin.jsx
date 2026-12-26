import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { db } from '../lib/supabase'
import { isDemo } from '../lib/supabase'
import AdminLogin from '../admin/AdminLogin'
import Dashboard from '../admin/Dashboard'
export default function Admin() {
  const [state, setState] = useState('checking'), [msg, setMsg] = useState('')
  async function check() {
    const { data: { session } } = await db.auth.getSession()
    if (!session) return setState('out')
    const { data } = await db.rpc('is_admin')
    setState(data ? 'in' : 'denied')
  }
  useEffect(() => { check() }, [])
  async function login(e) {
    e.preventDefault()
    const { error } = await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)))
    if (error) return setMsg(error.message)
    setMsg(''); check()
  }
  const logout = async () => { await db.auth.signOut(); location.reload() }
  if (state === 'checking') return <p>Checking your login…</p>
  if (state === 'out') return <><p><Link to="/">← Back to website</Link></p>{isDemo && <p>Preview login: type any email and password.</p>}<AdminLogin login={login} msg={msg} /></>
  if (state === 'denied') return <><p>This account is not an admin.</p><button onClick={logout}>Log out</button></>
  return <Dashboard logout={logout} />
}
