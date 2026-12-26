import { useState } from 'react'
import { db } from '../../lib/supabase'
import { check, upload } from '../api'
import { Confirm, Check, Field } from '../ui'
const kinds = { type: 'Category', chain: 'Chain / base design', charm: 'Charm' }
export default function Customization({ parts, config, saveConfig, run }) {
  const [edit, setEdit] = useState(null)
  async function save(e) {
    e.preventDefault()
    const f = new FormData(e.target), file = f.get('image')
    const row = { kind: f.get('kind'), name: f.get('name').trim(), price: +f.get('price'), category: f.get('category'), sizes: f.get('sizes'), color: f.get('color'), glyph: f.get('glyph') }
    const ok = await run((async () => {
      row.images = file.size ? [await upload(file)] : edit.images || []
      await check(edit.id ? db.from('parts').update(row).eq('id', edit.id) : db.from('parts').insert({ ...row, active: true }))
    })())
    if (ok) setEdit(null)
  }
  const types = parts.filter(p => p.kind === 'type')
  return <>
    <Check label="Customization is open to customers" checked={config.customEnabled !== false} onChange={e => saveConfig({ customEnabled: e.target.checked })} />
    <Field label="Engraving price (Rs.)"><input type="number" min="0" defaultValue={config.engravingFee ?? 300} onBlur={e => saveConfig({ engravingFee: Math.max(0, +e.target.value) })} /></Field>
    {edit ? <form onSubmit={save} className="pform">
      <Field label="Kind"><select name="kind" defaultValue={edit.kind || 'charm'}>{Object.entries(kinds).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
      <Field label="Name"><input name="name" defaultValue={edit.name} required /></Field><Field label="Price"><input name="price" type="number" min="0" defaultValue={edit.price} required /></Field>
      <Field label="For category (chains)"><select name="category" defaultValue={edit.category || ''}><option value="">All</option>{types.map(t => <option key={t.id}>{t.name}</option>)}</select></Field>
      <Field label="Sizes (chains)"><input name="sizes" defaultValue={edit.sizes} /></Field><Field label="Symbol if no image"><input name="glyph" defaultValue={edit.glyph} /></Field>
      <Field label="Colour"><input name="color" defaultValue={edit.color} /></Field><Field label="Image"><input name="image" type="file" accept="image/*" /></Field>
      <button>Save</button><button type="button" onClick={() => setEdit(null)}>Cancel</button></form>
    : <><button onClick={() => setEdit({})}>Add option</button>{Object.entries(kinds).map(([k, t]) => <div key={k}><h3>{t}</h3>{parts.filter(p => p.kind === k).map(p => <div className="item" key={p.id}>
        {p.images?.[0] ? <img src={p.images[0]} alt="" /> : <i>{p.glyph || '◇'}</i>}<span>{p.name}<small>Rs. {p.price} {p.category}</small></span>
        <button onClick={() => run(check(db.from('parts').update({ active: p.active === false }).eq('id', p.id)))}>{p.active === false ? 'Disabled' : 'Enabled'}</button>
        <button onClick={() => setEdit(p)}>Edit</button><Confirm onYes={() => run(check(db.from('parts').delete().eq('id', p.id)))} /></div>)}</div>)}</>}
  </>
}
