import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../lib/supabase'
import { useStore } from '../context/StoreContext'
import { mergeSections, PLACEMENTS } from '../lib/defaults'
import { check } from './api'
import OrderList from './OrderList'
import Overview from './views/Overview'
import Products from './views/Products'
import ProductForm from './views/ProductForm'
import Categories from './views/Categories'
import Placement from './views/Placement'
import Customization from './views/Customization'
import Sales from './views/Sales'
import Inventory from './views/Inventory'
import Homepage from './views/Homepage'
import GalleryEditor from './views/GalleryEditor'
import Settings from './views/Settings'
import './admin.css'
const menu = { dashboard: 'Dashboard', products: 'Products', add: 'Add New Product', categories: 'Categories', collections: 'Collections', gallery: 'Explore Collection Images', custom: 'Customization',
  sales: 'Sales & Coupons', inventory: 'Inventory', orders: 'Orders', home: 'Website Content', settings: 'Store Settings' }
export default function Dashboard({ logout }) {
  const store = useStore()
  const [place, setPlace] = useState('Special Picks for You')
  const [tab, setTab] = useState('dashboard'), [product, setProduct] = useState(null), [orders, setOrders] = useState([]), [msg, setMsg] = useState('')
  const load = async () => { const { data } = await db.from('orders').select('*').order('created_at', { ascending: false }); setOrders(data || []); await store.reload() }
  useEffect(() => { load() }, [])
  async function run(job) {
    setMsg('Saving…')
    try { await job; setMsg('Saved ✓'); return true } catch (e) { setMsg(e.message || 'Could not save'); return false } finally { await load() }
  }
  const go = t => { setTab(t); setProduct(null); setMsg('') }
  const config = store.settings.config || {}
  const saveConfig = patch => run(check(db.from('settings').update({ config: { ...config, ...patch } }).eq('id', 1)))
  const sections = mergeSections(config.sections)
  const p = { ...store, run, config, saveConfig, orders }
  const view = () => {
    if (tab === 'add' || product) return <ProductForm key={product?.id || 'new'} product={product} categories={store.categories} run={run} done={() => go('products')} />
    switch (tab) {
      case 'products': return <Products {...p} edit={setProduct} />
      case 'categories': return <Categories {...p} />
      case 'collections': return <><select value={place} onChange={e => setPlace(e.target.value)} aria-label="Collection">{PLACEMENTS.map(x => <option key={x}>{x}</option>)}</select><Placement key={place} place={place} {...p} /></>
      case 'gallery': return <GalleryEditor {...p} />
      case 'custom': return <Customization {...p} />
      case 'sales': return <Sales {...p} />
      case 'inventory': return <Inventory {...p} />
      case 'orders': return <OrderList orders={orders} done={q => run(check(q))} />
      case 'home': return <Homepage {...p} sections={sections} />
      case 'settings': return <Settings {...p} />
      default: return <Overview {...p} go={go} />
    }
  }
  return <div className="admin"><aside><b className="brand">MKS.</b><Link to="/" className="back">← Back to website</Link>{Object.entries(menu).map(([k, v]) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => go(k)}>{v}</button>)}<button onClick={logout}>Log out</button></aside>
    <div><h2>{product ? 'Edit product' : menu[tab]}</h2><p role="status" className="status">{msg}</p>{view()}</div></div>
}
