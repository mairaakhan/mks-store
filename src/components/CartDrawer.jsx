import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { rs } from '../lib/format'
import CartLines from './CartLines'
import './cart.css'

export default function CartDrawer() {
  const { cart, open, setOpen } = useStore()
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    const key = e => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const sub = cart.reduce((a, x) => a + x.price * x.qty, 0)
  return <>
    <div className={'shade' + (open ? ' open' : '')} onClick={() => setOpen(false)} />
    <aside className={'drawer' + (open ? ' open' : '')} role="dialog" aria-label="Your bag" aria-hidden={!open}>
      <header><h3>Your bag ({cart.reduce((a, x) => a + x.qty, 0)})</h3><button onClick={() => setOpen(false)} aria-label="Close bag">✕</button></header>
      <div className="drawer-body">{cart.length ? <CartLines /> : <p className="py-16 text-center">Your bag is waiting ♡</p>}</div>
      <footer>{cart.length > 0 && <><p className="sum"><span>Subtotal</span><b>{rs(sub)}</b></p><small>Delivery and coupons are added at checkout.</small>
        <Link to="/cart" className="btn solid" onClick={() => setOpen(false)}>Checkout</Link></>}
        <button onClick={() => setOpen(false)}>Continue shopping</button></footer>
    </aside>
  </>
}
