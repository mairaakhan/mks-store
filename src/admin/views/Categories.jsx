import { db } from '../../lib/supabase'
import { check } from '../api'
import { Confirm } from '../ui'
export default function Categories({ categories, run }) {
  const set = (id, row) => run(check(db.from('categories').update(row).eq('id', id)))
  const swap = (i, j) => categories[j] && run(Promise.all(categories.map((c, k) => check(db.from('categories').update({ sort: k === i ? j : k === j ? i : k }).eq('id', c.id)))))
  function add(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    run(check(db.from('categories').insert({ name: f.get('name').trim(), parent: f.get('parent'), sort: categories.length, active: true })))
    e.target.reset()
  }
  return <><form onSubmit={add} className="row"><input name="name" placeholder="New category" required />
    <select name="parent"><option value="">Main category</option>{categories.filter(c => !c.parent).map(c => <option key={c.id} value={c.name}>Under {c.name}</option>)}</select><button>Add</button></form>
    {categories.map((c, i) => <div className="item" key={c.id}>
      <input defaultValue={c.name} aria-label="Category name" onBlur={e => e.target.value.trim() && e.target.value !== c.name && set(c.id, { name: e.target.value.trim() })} />
      <small>{c.parent && 'in ' + c.parent}</small>
      <button onClick={() => swap(i, i - 1)}>↑</button><button onClick={() => swap(i, i + 1)}>↓</button>
      <button onClick={() => set(c.id, { active: !c.active })}>{c.active ? 'Active' : 'Off'}</button>
      <Confirm onYes={() => run(check(db.from('categories').delete().eq('id', c.id)))} />
    </div>)}</>
}
