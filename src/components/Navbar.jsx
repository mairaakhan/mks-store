import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import NavDropdown from './NavDropdown'
export default function Navbar() {
  const { cart, setOpen } = useStore()
  const ref = useRef(null)
  const [small, setSmall] = useState(false)
  const count = cart.reduce((a, x) => a + x.qty, 0)
  useEffect(() => {
    // The pinned gallery sits under the header, so it needs to know the header's height.
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--nav', ref.current.offsetHeight + 'px'))
    ro.observe(ref.current)
    const on = () => setSmall(s => window.scrollY > (s ? 10 : 60))
    window.addEventListener('scroll', on, { passive: true })
    return () => { ro.disconnect(); window.removeEventListener('scroll', on) }
  }, [])
  return <nav ref={ref} className={small ? 'top small' : 'top'}><Link className="logo" to="/" aria-label="Maira Khan Store home">MKS.</Link><Link to="/">Home</Link><NavDropdown label="Women" /><NavDropdown label="Men" />
    <Link to="/customize">Customize</Link><Link to="/admin">Admin</Link>
    <button className="bag" onClick={() => setOpen(true)}><span key={count} className="pop">Bag ({count}) ♡</span></button></nav>
}
