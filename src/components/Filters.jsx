export default function Filters({ f, setF, cat, setQ, products }) {
  const select = (label, key, options) => <label>{label} <select value={f[key]} onChange={e => setF({ ...f, [key]: e.target.value })}>
    {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
  return <div className="row">
      <label>Category <select value={cat} onChange={e => setQ(e.target.value ? { cat: e.target.value } : {})}>
        <option value="">All</option>{[...new Set(products.map(p => p.category))].map(c => <option key={c}>{c}</option>)}</select></label>
      {select('Availability', 'stock', [['', 'All'], ['in', 'In stock'], ['out', 'Out of stock']])}
      {select('Material', 'material', [['', 'All'], ['Gold', 'Gold'], ['Silver', 'Silver'], ['Steel', 'Steel'], ['Pearl', 'Pearl']])}
      {select('Sort', 'sort', [['', 'Newest'], ['lo', 'Price, low to high'], ['hi', 'Price, high to low'], ['az', 'Name']])}
    </div>
}
