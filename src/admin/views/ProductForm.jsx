import { useState } from 'react'
import { db } from '../../lib/supabase'
import { PLACEMENTS } from '../../lib/defaults'
import { upload, saveProduct, check } from '../api'
import { Field, Check } from '../ui'
const blank = { name: '', description: '', price: '', sale_price: '', stock: 1, category: '', subcategory: '', gender: 'Unisex', material: '', sizes: '', sku: '', badge: '', active: true, available: true, placements: [], images: [] }
export default function ProductForm({ product, categories, run, done }) {
  const p = product || blank
  const [photos, setPhotos] = useState(p.images || []), [files, setFiles] = useState([])
  const [off, setOff] = useState(p.sale_price ? String(Math.round(100 - p.sale_price * 100 / p.price)) : '')
  const [price, setPrice] = useState(p.price), [places, setPlaces] = useState(p.placements || [])
  async function submit(e) {
    e.preventDefault()
    const f = new FormData(e.target), row = { ...p, id: p.id || crypto.randomUUID() }
    for (const k of ['name', 'description', 'category', 'subcategory', 'gender', 'material', 'sizes', 'sku', 'badge']) row[k] = f.get(k).trim()
    row.price = +price; row.sale_price = +off > 0 ? Math.round(price * (1 - off / 100)) : null; row.stock = +f.get('stock')
    row.active = f.has('active'); row.available = row.active; row.placements = places
    const ok = await run((async () => {
      row.images = [...photos, ...await Promise.all(files.map(upload))]
      const charm = f.get('charm'); if (charm?.size) row.charm_only = await upload(charm)
      // Typing a new category name creates it.
      for (const [name, parent] of [[row.category, ''], [row.subcategory, row.category]])
        if (name && !categories.some(c => c.name === name)) await check(db.from('categories').insert({ name, parent, sort: categories.length, active: true }))
      await saveProduct(row, !p.id)
    })())
    if (ok) done()
  }
  const input = (name, label, props) => <Field label={label}><input name={name} defaultValue={p[name] ?? ''} {...props} /></Field>
  const suggest = (name, label, list) => <Field label={label}><input name={name} list={'l-' + name} defaultValue={p[name]} placeholder="Choose or type a new one" autoComplete="off" /><datalist id={'l-' + name}>{list.map(o => <option key={o} value={o} />)}</datalist></Field>
  return <form onSubmit={submit} className="pform">
    <fieldset><legend>Photos</legend>
      <div className="thumbs big">{photos.map(u => <figure key={u}><img src={u} alt="" /><button type="button" onClick={() => setPhotos(photos.filter(x => x !== u))} aria-label="Remove photo">×</button></figure>)}
        {files.map(x => <figure key={x.name}><img src={URL.createObjectURL(x)} alt={x.name} /></figure>)}</div>
      <input type="file" accept="image/*" multiple aria-label="Add photos" onChange={e => setFiles([...e.target.files])} /><small>Best size: 1200 × 1500 px (width × height). The whole picture is always shown, nothing is cut. The first one is the cover.</small></fieldset>
    <fieldset><legend>Details</legend>{input('name', 'Name', { required: true })}<Field label="Description"><textarea name="description" rows="3" defaultValue={p.description} /></Field>
      <div className="two">{suggest('category', 'Category', categories.filter(c => !c.parent).map(c => c.name))}{suggest('subcategory', 'Subcategory', categories.filter(c => c.parent).map(c => c.name))}
        <Field label="For"><select name="gender" defaultValue={p.gender}>{['Women', 'Men', 'Unisex'].map(o => <option key={o}>{o}</option>)}</select></Field>
        {input('material', 'Material')}{input('sizes', 'Sizes (comma separated)')}{input('sku', 'SKU')}</div></fieldset>
    <fieldset><legend>Price and stock</legend><div className="two">
      <Field label="Price (Rs.)"><input type="number" min="1" required value={price} onChange={e => setPrice(e.target.value)} /></Field>
      <Field label="Discount %"><input type="number" min="0" max="90" value={off} onChange={e => setOff(e.target.value)} /></Field>
      {input('stock', 'Quantity', { type: 'number', min: 0, required: true })}{input('badge', 'Badge (optional)')}</div>
      {+off > 0 && price > 0 && <p>Customer pays <b>Rs. {Math.round(price * (1 - off / 100))}</b></p>}</fieldset>
    <fieldset><legend>Show in</legend><div className="chips">{PLACEMENTS.map(x => <button type="button" key={x} className={places.includes(x) ? 'on' : ''} aria-pressed={places.includes(x)} onClick={() => setPlaces(places.includes(x) ? places.filter(y => y !== x) : [...places, x])}>{x}</button>)}</div>
      {places.includes('Customization') && <Field label="Charm photo without chain (optional, transparent PNG)"><input name="charm" type="file" accept="image/png,image/webp" /></Field>}
      <Check label="On sale to customers (visible)" name="active" defaultChecked={p.active} /></fieldset>
    <button className="on">{p.id ? 'Save changes' : 'Publish product'}</button>
  </form>
}
