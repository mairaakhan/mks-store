import { COLLECTIONS } from '../lib/defaults'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { cost } from '../lib/format'
import ProductCard from '../components/ProductCard'
import Filters from '../components/Filters'
export default function Shop({ gender = '' }) {
  const { products, loading, categories } = useStore()
  const off = categories.filter(c => !c.active).map(c => c.name)
  const [q, setQ] = useSearchParams()
  const [f, setF] = useState({ stock: '', sort: '', material: '' })
  const cat = q.get('cat') || ''
  let list = products.filter(p => p.active && !off.includes(p.category) && (!gender || [gender, 'Unisex'].includes(p.gender)) && (!cat || p.category === cat || p.subcategory === cat || p.placements?.includes(COLLECTIONS[cat]))
    && (!f.stock || (f.stock === 'in') === p.stock > 0) && (!f.material || p.material.toLowerCase().includes(f.material.toLowerCase())))
  if (f.sort === 'lo') list = [...list].sort((a, b) => cost(a) - cost(b))
  if (f.sort === 'hi') list = [...list].sort((a, b) => cost(b) - cost(a))
  if (f.sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  
  return <>
    <h1>{gender || 'All jewellery'}</h1>
    <Filters f={f} setF={setF} cat={cat} setQ={setQ} products={products} />
    <div className="grid">{list.map(p => <ProductCard key={p.id} p={p} />)}</div>
    {!list.length && <p>{loading ? 'Loading…' : 'No products match these filters.'}</p>}
  </>
}
