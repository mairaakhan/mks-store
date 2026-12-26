import { useStore } from '../context/StoreContext'
import { rs } from '../lib/format'
export default function CartLines() {
  const { cart, setCart, products } = useStore()
  const change = (key, by) => setCart(c => c.map(x => x.key === key ? { ...x, qty: Math.max(1, Math.min(20, x.qty + by)) } : x))
  return <>{cart.map(x => {
    const image = products.find(p => p.id === x.product_id)?.images?.[0]
    return <div className="line" key={x.key}>
      <div className="thumb">{image ? <img src={image} alt="" /> : '✦'}</div>
      <div><p>{x.name}</p><small>{[x.size && 'Size ' + x.size, x.engraving && 'Engraving: ' + x.engraving].filter(Boolean).join(' · ')}</small>
        <div className="qty"><button type="button" onClick={() => change(x.key, -1)} aria-label="Less">−</button><span>{x.qty}</span><button type="button" onClick={() => change(x.key, 1)} aria-label="More">+</button>
          <button type="button" className="remove" onClick={() => setCart(c => c.filter(y => y.key !== x.key))}>Remove</button></div></div>
      <b>{rs(x.price * x.qty)}</b>
    </div>
  })}</>
}
