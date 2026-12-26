import { rs } from '../../lib/format'
export default function Overview({ products, orders, go }) {
  const cards = [['Products', products.length, 'products'], ['Out of stock', products.filter(p => p.stock < 1).length, 'inventory'],
    ['Low stock', products.filter(p => p.stock > 0 && p.stock <= 3).length, 'inventory'], ['New orders', orders.filter(o => o.status === 'New').length, 'orders'],
    ['Sales', rs(orders.filter(o => o.status !== 'Cancelled').reduce((a, o) => a + o.total, 0)), 'orders']]
  return <div className="stats">{cards.map(([t, v, to]) => <button key={t} onClick={() => go(to)}><b>{v}</b>{t}</button>)}</div>
}
