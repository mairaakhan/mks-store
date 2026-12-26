import { useEffect, useState } from 'react'
import { db } from '../../lib/supabase'
import { rs } from '../../lib/format'
import { saveProduct, check } from '../api'
import { Confirm } from '../ui'
export default function Sales({ products, categories, run }) {
  const [off, setOff] = useState(10), [cat, setCat] = useState(''), [coupons, setCoupons] = useState([])
  const load = async () => setCoupons((await db.from('coupons').select('*')).data || [])
  useEffect(() => { load() }, [])
  const coupon = async job => { await run(job); load() }
  const discount = (p, pct) => saveProduct({ ...p, sale_price: pct > 0 && pct <= 90 ? Math.round(p.price * (1 - pct / 100)) : null })
  const group = () => products.filter(p => !cat || p.category === cat)
  function add(e) {
    e.preventDefault()
    const f = new FormData(e.target), code = f.get('code').trim().toUpperCase()
    coupon(check(db.from('coupons').insert({ id: code, percent: +f.get('percent'), active: true }))); e.target.reset()
  }
  return <>
    <fieldset><legend>Coupon codes</legend><form onSubmit={add} className="row"><input name="code" placeholder="Code, e.g. EID15" required maxLength="20" /><input name="percent" type="number" min="1" max="90" placeholder="% off" required /><button>Create coupon</button></form>
      {coupons.map(c => <div className="item" key={c.id}><span><b>{c.id}</b><small>{c.percent}% off the order</small></span>
        <button onClick={() => coupon(check(db.from('coupons').update({ active: !c.active }).eq('id', c.id)))}>{c.active ? 'Active' : 'Off'}</button>
        <Confirm onYes={() => coupon(check(db.from('coupons').delete().eq('id', c.id)))} /></div>)}</fieldset>
    <fieldset><legend>Sale by percentage</legend><div className="row"><input type="number" min="1" max="90" value={off} onChange={e => setOff(+e.target.value)} aria-label="Percent off" /> % off
      <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Apply to"><option value="">all products</option>{categories.filter(c => !c.parent).map(c => <option key={c.id}>{c.name}</option>)}</select>
      <button className="on" onClick={() => run(Promise.all(group().map(p => discount(p, off))))}>Start sale</button><button onClick={() => run(Promise.all(group().map(p => discount(p, 0))))}>End sale</button></div>
      {products.map(p => <div className="item" key={p.id}><span>{p.name}<small>{rs(p.price)}{p.sale_price && ` → ${rs(p.sale_price)}`}</small></span>
        <input type="number" min="0" max="90" key={p.sale_price} placeholder="% off" aria-label={'Discount for ' + p.name} defaultValue={p.sale_price ? Math.round(100 - p.sale_price * 100 / p.price) : ''}
          onBlur={e => e.target.value !== e.target.defaultValue && run(discount(p, +e.target.value))} /></div>)}</fieldset>
  </>
}
