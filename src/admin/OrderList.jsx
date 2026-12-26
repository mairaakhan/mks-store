import { db } from '../lib/supabase'
import { rs } from '../lib/format'
export default function OrderList({ orders, done }) {
  return <>{orders.map(o => <div className="row" key={o.id}><span>{o.name}, {o.phone}<br />{o.address}<br />
        {o.items.map((i, n) => <span key={n}>{i.qty} × {i.name} {i.size} {i.engraving}{i.positions && ` (charm positions ${i.positions.join(', ')}%)`}<br /></span>)}<b>{rs(o.total)}</b></span>
        <select value={o.status} onChange={e => done(db.from('orders').update({ status: e.target.value }).eq('id', o.id))}>
          {['New', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(s => <option key={s}>{s}</option>)}</select></div>)}</>
}
