import { saveProduct } from '../api'
export default function Inventory({ products, run }) {
  return <>{[...products].sort((a, b) => a.stock - b.stock).map(p => <div className="item" key={p.id}><span>{p.name}<small>{p.sku}</small></span>
    <b>{p.stock < 1 ? 'Out of stock' : p.stock <= 3 ? 'Low' : ''}</b>
    <input type="number" min="0" key={p.stock} defaultValue={p.stock} aria-label={'Quantity of ' + p.name} onBlur={e => +e.target.value !== p.stock && +e.target.value >= 0 && run(saveProduct({ ...p, stock: +e.target.value }))} /></div>)}</>
}
