import { saveProduct } from '../api'
import { Check } from '../ui'
export default function Placement({ place, products, run }) {
  return <>{products.map(p => <div className="item" key={p.id}>{p.images?.[0] ? <img src={p.images[0]} alt="" /> : <i>◇</i>}<span>{p.name}<small>{p.category}</small></span>
    <Check label="Show here" checked={!!p.placements?.includes(place)} onChange={e => run(saveProduct({ ...p, placements: e.target.checked ? [...(p.placements || []), place] : p.placements.filter(x => x !== place) }))} /></div>)}</>
}
