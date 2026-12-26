import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './extras.css'
export function Reveal({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ref.current.classList.add('seen'); io.disconnect() } }, { threshold: 0.1 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className="reveal">{children}</div>
}
export function Marquee({ text }) {
  const row = <span>{Array(4).fill(text + ' ✦ ').join('')}</span>
  return <div className="marquee" aria-label={text}><div aria-hidden="true">{row}{row}</div></div>
}
const stones = [['Jan', 'Garnet', '#8e1b32', 'devotion'], ['Feb', 'Amethyst', '#8a5bb8', 'calm'], ['Mar', 'Aquamarine', '#6fc3cf', 'courage'], ['Apr', 'Diamond', '#cfe3f7', 'strength'], ['May', 'Emerald', '#1f9d63', 'new beginnings'], ['Jun', 'Pearl', '#e6dac0', 'grace'],
  ['Jul', 'Ruby', '#c4123f', 'passion'], ['Aug', 'Peridot', '#9fbf3b', 'joy'], ['Sep', 'Sapphire', '#2450b5', 'wisdom'], ['Oct', 'Opal', '#e3a9c6', 'imagination'], ['Nov', 'Topaz', '#e8a12d', 'warmth'], ['Dec', 'Turquoise', '#2bb3a6', 'good luck']]
export function Birthstone({ title }) {
  const [i, setI] = useState(new Date().getMonth())
  const [, name, color, meaning] = stones[i]
  return <section className="birth" style={{ '--stone': color }}>
    <h2 className="!text-4xl">{title}</h2><p>Tap your birth month.</p>
    <div className="months">{stones.map((s, k) => <button key={s[0]} className={k === i ? 'on' : ''} aria-pressed={k === i} onClick={() => setI(k)}>{s[0]}</button>)}</div>
    <div className="gem" key={i}><i /></div>
    <h3 className="!text-3xl">{name}</h3><p>Often linked with {meaning}.</p>
    <Link to="/customize" className="btn pill">Make your own ♡</Link>
  </section>
}
