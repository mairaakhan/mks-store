import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
// @ts-ignore: the store is still JavaScript
import { useStore } from '@/context/StoreContext'
import pendant from '@/assets/heart-pendant.webp'
import mist from '@/assets/hero-necklaces.jpg'
import './hero.css'

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const swing = useRef<HTMLDivElement>(null)
  const last = useRef(0)
  const { products, add, settings } = useStore()
  const config = settings.config || {}
  const title: string = config.heroTitle || 'MAIRA KHAN STORE'
  const go = useNavigate()
  const buy = () => {
    const p = products.find((x: any) => x.name === 'Heart stone pendant' && x.active && x.stock > 0)
    if (!p) return go('/Women?cat=Necklaces')
    add({ key: p.id, product_id: p.id, size: '', name: p.name, price: p.sale_price || p.price, qty: 1 })
  }
  // The mist and the necklace lean after the pointer, which also leaves a few sparkles behind.
  const move = (e: PointerEvent) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = root.current!, r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
    el.style.setProperty('--x', String(x / r.width - 0.5))
    el.style.setProperty('--y', String(y / r.height - 0.5))
    if (e.timeStamp - last.current < 220) return
    last.current = e.timeStamp
    const s = document.createElement('span')
    s.className = 'sparkle'; s.textContent = '✦'; s.style.left = x + 'px'; s.style.top = y + 'px'
    s.onanimationend = () => s.remove()
    el.appendChild(s)
  }
  const nudge = () => { if (!swing.current!.getAnimations().length) swing.current!.animate(
    [{ rotate: '0deg' }, { rotate: '2deg' }, { rotate: '-1.2deg' }, { rotate: '0deg' }], { duration: 4500, easing: 'ease-in-out' }) }
  return <section ref={root} onPointerMove={move} className="dream">
    <img src={mist} alt="" className="mist" />
    {['#d4d4d4', '#bcbcbc', '#ececec', '#ffffff'].map((c, i) => <i key={c} className="orb" style={{ '--c': c, '--i': i } as CSSProperties} />)}
    <div className="hang">
      <div ref={swing} className="swing">
        <img src={config.heroImage || pendant} alt="Gold chain with an emerald green heart pendant" onClick={nudge} draggable={false} />
        <button onClick={buy} className="buy float">Buy now ♡</button>
      </div>
    </div>
    <div className="words">
      <h1 aria-label={title}>{[...title].map((c, i) => <span key={i} aria-hidden="true" className="letter" style={{ animationDelay: `${1.4 + i * .06}s, ${4 + i * .25}s` }}>{c === ' ' ? '\u00a0' : c}</span>)}</h1>
      <p>{config.heroText || 'Jewelry that feels like a little dream.'}</p>
      <div className="flex justify-center gap-3">
        <Link to="/customize" className="btn pill bg-black !text-white">Create yours <ArrowUpRight size={16} /></Link>
        <Link to="/Women" className="btn pill bg-white/50 backdrop-blur">Shop now</Link>
      </div>
    </div>
  </section>
}
