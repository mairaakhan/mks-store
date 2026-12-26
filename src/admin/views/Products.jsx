import { useState } from 'react'
import { rs } from '../../lib/format'
import { saveProduct, removeProduct } from '../api'
import { Confirm } from '../ui'
export default function Products({ products, run, edit }) {
  const [q, setQ] = useState('')
  return <><input placeholder="Search name or SKU" value={q} onChange={e => setQ(e.target.value)} />
    {products.filter(p => (p.name + p.sku).toLowerCase().includes(q.toLowerCase())).map(p => <div className="item" key={p.id}>
      {p.images?.[0] ? <img src={p.images[0]} alt="" /> : <i>◇</i>}
      <span>{p.name}<small>{p.category} · {rs(p.sale_price || p.price)} · {p.stock > 0 ? p.stock + ' in stock' : 'Out of stock'}{!p.active && ' · Hidden'}</small></span>
      <button onClick={() => edit(p)}>Edit</button>
      <button onClick={() => run(saveProduct({ ...p, id: crypto.randomUUID(), name: p.name + ' copy', sku: '', active: false }, true))}>Duplicate</button>
      <button onClick={() => run(saveProduct({ ...p, active: !p.active }))}>{p.active ? 'Hide' : 'Show'}</button>
      <Confirm onYes={() => run(removeProduct(p.id))} />
    </div>)}</>
}
