import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
// @ts-ignore: the store is still JavaScript
import { useStore } from '@/context/StoreContext'
import { rs } from '@/lib/format.js'
import Icon from '@/components/Icon'
import Stage, { type Placed } from '@/components/Stage'
import './customize.css'

const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => <section className="step"><h3><b>{n}</b>{title}</h3>{children}</section>

export default function Customize() {
  const { parts, add, settings } = useStore()
  const config = settings.config || {}, fee = config.engravingFee ?? 300
  const [typeId, setType] = useState(''), [baseId, setBase] = useState(''), [size, setSize] = useState('')
  const [items, setItems] = useState<Placed[]>([]), [engraving, setEng] = useState(''), [done, setDone] = useState(false)
  const next = useRef(1)
  const of = (k: string) => parts.filter((p: any) => p.kind === k && p.active !== false)
  const type = of('type').find((p: any) => p.id === typeId)
  const bases = type ? of('chain').filter((p: any) => !p.category || p.category === type.name) : []
  const base = bases.find((p: any) => p.id === baseId)
  const sizes: string[] = (base?.sizes || '').split(',').map((s: string) => s.trim()).filter(Boolean)
  const ready = type && base && (!sizes.length || size)
  const eng = engraving.trim()
  const total = (type?.price || 0) + (base?.price || 0) + items.reduce((a, c) => a + c.part.price, 0) + (eng ? fee : 0)
  const metal = /silver/i.test(base?.name || '') ? '#a3abb5' : '#c9a24b'
  const put = (part: any) => { if (items.length < 12) { setDone(false); setItems(c => [...c, { key: next.current++, part, t: .5 + (c.length % 2 ? -1 : 1) * Math.ceil(c.length / 2) * .14 }]) } }
  const surprise = () => { const all = of('charm'); setItems([.26, .42, .58, .74].map(t => ({ key: next.current++, part: all[Math.floor(Math.random() * all.length)], t }))) }
  const spread = () => setItems(c => [...c].sort((a, b) => a.t - b.t).map((x, i) => ({ ...x, t: c.length === 1 ? .5 : .2 + (.6 * i) / (c.length - 1) })))
  const counts = items.reduce<Record<string, { n: number; sum: number }>>((o, c) => { const r = o[c.part.name] ||= { n: 0, sum: 0 }; r.n++; r.sum += c.part.price; return o }, {})
  const addToBag = () => {
    const sorted = [...items].sort((a, b) => a.t - b.t)
    const ids = [type.id, base.id, ...sorted.map(c => c.part.id)], positions = sorted.map(c => Math.round(c.t * 100))
    add({ key: [ids, size, eng, positions].join('|'), parts: ids, positions, size, engraving: eng, price: total, qty: 1,
      name: `Custom ${base.name}: ${sorted.map(c => c.part.name).join(', ') || 'no charms'}` })
    setDone(true)
  }
  if (config.customEnabled === false) return <p className="text-center">Customization is closed for now.</p>
  return <div className="lab">
    <header className="text-center"><h1>Jewelry Lab</h1><p>Make something that is only yours.</p></header>
    <div className="lab-grid">
      <div>
        <Step n={1} title="What are you making?"><div className="tiles">{of('type').map((p: any) =>
          <button key={p.id} className={p.id === typeId ? 'tile on' : 'tile'} onClick={() => { setType(p.id); setBase(''); setSize(''); setDone(false) }}>{p.images?.[0] ? <img src={p.images[0]} alt="" /> : <Icon name={p.name} />}{p.name}</button>)}</div></Step>
        {type && <Step n={2} title="Choose a base design"><div className="tiles">{bases.map((p: any) =>
          <button key={p.id} className={p.id === baseId ? 'tile on' : 'tile'} onClick={() => { setBase(p.id); setSize(''); setDone(false) }}>{p.images?.[0] ? <img src={p.images[0]} alt="" /> : <Icon name={type.name} />}{p.name}<small>{rs(p.price)}</small></button>)}</div>
          {!bases.length && <p>No designs for this yet.</p>}</Step>}
        {base && sizes.length > 0 && <Step n={3} title="Pick your size"><div className="flex flex-wrap gap-2">{sizes.map(s => <button key={s} className={s === size ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>)}</div></Step>}
        {ready && <Step n={4} title="Add your charms"><div className="tiles">{of('charm').map((p: any) =>
          <button key={p.id} className="tile" onClick={() => put(p)} disabled={items.length >= 12}>{p.images?.[0] ? <img src={p.images[0]} alt="" /> : <span style={{ color: p.color || undefined }}>{p.glyph}</span>}{p.name}<small>+ {rs(p.price)}</small></button>)}</div>
          <input className="mt-4 w-full" maxLength={16} placeholder={`Engraving or initials (+ Rs. ${fee})`} aria-label="Engraving" value={engraving} onChange={e => setEng(e.target.value)} /></Step>}
      </div>
      <aside className="summary">
        {type ? <Stage type={type.name} metal={metal} items={items} setItems={setItems} engraving={eng} /> : <p className="py-24 text-center">Start by choosing what you’re making ♡</p>}
        {ready && <div className="flex justify-center gap-2"><button onClick={surprise}>Surprise me 🎲</button><button onClick={spread}>Space evenly</button><button onClick={() => setItems([])}>Clear</button></div>}
        {type && <dl>
          <div><dt>{type.name}</dt><dd>{rs(type.price)}</dd></div>
          {base && <div><dt>{base.name}{size && `, ${size}`}</dt><dd>{rs(base.price)}</dd></div>}
          {Object.entries(counts).map(([name, r]) => <div key={name}><dt>{name} × {r.n}</dt><dd>{rs(r.sum)}</dd></div>)}
          {eng && <div><dt>Engraving</dt><dd>{rs(fee)}</dd></div>}
          <div className="total"><dt>Total</dt><dd key={total}>{rs(total)}</dd></div>
        </dl>}
        {type && <button className="on w-full" disabled={!ready} onClick={addToBag}>{ready ? 'Add to bag ♡' : 'Choose a design and size'}</button>}
        {done && <p role="status" className="mt-2 text-center">Yay, it’s in your bag! <Link className="underline" to="/cart">View bag</Link></p>}
      </aside>
    </div>
  </div>
}
