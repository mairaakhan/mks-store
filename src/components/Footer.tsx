import { useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { Facebook, Instagram, Music2 } from 'lucide-react'
// @ts-ignore
import { useStore } from '@/context/StoreContext'
import './footer.css'

const icons = { Instagram, Facebook, TikTok: Music2 }

export default function Footer() {
  const [note, setNote] = useState('')
  const config = useStore().settings.config || {}
  const safe = (u?: string) => /^https:\/\//.test(u || '') ? u! : ''
  const SOCIALS = { Instagram: safe(config.instagram), Facebook: safe(config.facebook), TikTok: safe(config.tiktok) }
  const glow = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return <footer onPointerMove={glow} className="foot2">
    <div className="cols">
      <div><h3>Maira Khan Store</h3><p>{config.footer || 'Jewelry that feels like you. Made to be personal.'}</p></div>
      <div role="navigation" aria-label="Shop" className="col"><b>Shop</b><Link to="/Women">Women</Link><Link to="/Men">Men</Link><Link to="/customize">Customize</Link></div>
      <div role="navigation" aria-label="Help" className="col"><b>Help</b><Link to="/cart">Your bag</Link><span>Cash on delivery</span></div>
      <div><b>Follow</b><div className="social">{Object.entries(SOCIALS).map(([name, url]) => {
        const Icon = icons[name as keyof typeof icons]
        return url ? <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name}><Icon size={18} /></a>
          : <button key={name} onClick={() => setNote(`Our ${name} page is coming soon`)} aria-label={name}><Icon size={18} /></button>
      })}</div><p role="status" className="note">{note}</p></div>
    </div>
    <Link to="/" aria-label="Maira Khan Store home" className="giant">MKS.</Link>
    <p className="legal">© {new Date().getFullYear()} Maira Khan Store</p>
  </footer>
}
