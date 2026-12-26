import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { db } from '../lib/supabase'
const Ctx = createContext(); export const useStore = () => useContext(Ctx)
const saved = () => { try { return JSON.parse(localStorage.getItem('mksCart')) || [] } catch { return [] } }
export function StoreProvider({ children }) {
  const [data, setData] = useState({ categories: [], products: [], parts: [], settings: { delivery: 250, banner: '' }, loading: true, error: '' })
  const [cart, setCart] = useState(saved)
  const reload = useCallback(async () => {
    const [p, c, s, k] = await Promise.all([db.from('products').select('*').order('created_at', { ascending: false }),
      db.from('parts').select('*').order('name'), db.from('settings').select('*').single(), db.from('categories').select('*').order('sort')])
    setData({ categories: k.data || [], products: p.data || [], parts: c.data || [], settings: s.data || { delivery: 250 }, loading: false,
      error: p.error || c.error || s.error ? 'Could not load the store. Refresh to try again.' : '' })
  }, [])
  useEffect(() => { reload() }, [reload])
  useEffect(() => { try { localStorage.setItem('mksCart', JSON.stringify(cart)) } catch {} }, [cart])
  const [open, setOpen] = useState(false)
  const add = item => { setOpen(true); setCart(c => c.some(x => x.key === item.key)
    ? c.map(x => x.key === item.key ? { ...x, qty: x.qty + item.qty } : x) : [...c, item]) }
  return <Ctx.Provider value={{ ...data, cart, setCart, add, open, setOpen, reload }}>{children}</Ctx.Provider>
}
