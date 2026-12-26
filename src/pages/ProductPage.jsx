import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { rs, cost } from '../lib/format'
import ProductImage from '../components/ProductImage'
export default function ProductPage() {
  const { id } = useParams()
  const { products, add, loading } = useStore()
  const [size, setSize] = useState(''), [qty, setQty] = useState(1), [img, setImg] = useState(0), [done, setDone] = useState(false)
  const p = products.find(x => x.id === id && x.active)
  useEffect(() => { if (p) try { localStorage.setItem('mksLast', p.category) } catch {} }, [p?.category])
  if (!p) return <p>{loading ? 'Loading…' : 'This product is not available.'}</p>
  const sizes = p.sizes.split(',').map(s => s.trim()).filter(Boolean), chosen = size || sizes[0] || ''
  return <div className="split">
    <div><ProductImage src={p.images[img]} alt={p.name} /><div className="row">{p.images.length > 1 && p.images.map((u, i) => <button key={u} onClick={() => setImg(i)}>Photo {i + 1}</button>)}</div></div>
    <div><h1>{p.name}</h1><h3>{rs(cost(p))}</h3><p>{p.description}</p><p>{p.material}</p>
      {sizes.length > 0 && <label>Size <select value={chosen} onChange={e => setSize(e.target.value)}>{sizes.map(s => <option key={s}>{s}</option>)}</select></label>}
      {p.stock > 0 && p.available !== false ? <div className="row"><input type="number" aria-label="Quantity" min="1" max={p.stock} value={qty} onChange={e => setQty(+e.target.value)} />
        <button onClick={() => { if (qty >= 1 && qty <= p.stock) { add({ key: p.id + chosen, product_id: p.id, size: chosen, name: p.name, price: cost(p), qty }); setDone(true) } }}>Add to bag</button></div>
        : <p>Out of stock</p>}
      {done && <p role="status">Added. <Link to="/cart">View your bag</Link></p>}
    </div></div>
}
