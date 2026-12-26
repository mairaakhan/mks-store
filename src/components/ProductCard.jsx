import { Link } from 'react-router-dom'
import { rs, cost } from '../lib/format'
import ProductImage from './ProductImage'
export default function ProductCard({ p }) {
  return <Link className="card" to={'/product/' + p.id}><ProductImage src={p.images[0]} alt={p.name} />{(p.badge || p.sale_price) && <span className="badge">{p.badge || 'Sale'}</span>}<h3>{p.name}</h3>
  <p>{p.sale_price && <s>{rs(p.price)} </s>}{rs(cost(p))}{(p.stock < 1 || p.available === false) && ' · Out of Stock'}</p></Link>
}
