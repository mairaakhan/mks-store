import pendant from '../assets/heart-pendant.webp'
// Stand-in used only when no Supabase keys are set. Data stays in this browser.
const P = (id, name, category, gender, material, price, stock) => ({ id, name, category, gender, material, price, stock, sale_price: null, sizes: '', description: 'Sample product', images: [], active: true })
const X = (id, kind, name, price, glyph = '') => ({ id, kind, name, price, glyph, images: [] })
const seed = () => { const all = {
  products: [P('h1', 'Heart stone pendant', 'Necklaces', 'Women', 'Gold', 1500, 10), P('h2', 'Round stone pendant', 'Necklaces', 'Women', 'Gold', 1500, 10), P('1', 'Aurora bracelet', 'Bracelets', 'Women', 'Gold', 1650, 10), P('2', 'Noor pendant', 'Necklaces', 'Women', 'Silver', 2100, 8),
    P('3', 'Pearl drops', 'Earrings', 'Women', 'Pearl', 1350, 5), P('4', 'Signet ring', 'Rings', 'Men', 'Silver', 1800, 5), P('5', 'Onyx curb chain', 'Necklaces', 'Men', 'Stainless steel', 2400, 6)],
  parts: [
    X('t0', 'type', 'Necklace', 600),
    X('t1', 'type', 'Bracelet', 400),
    X('t2', 'type', 'Anklet', 350),
    X('t3', 'type', 'Ring', 300),
    X('t4', 'type', 'Earrings', 500),
    { ...X('c1', 'chain', 'Gold cable', 1200), category: 'Necklace', sizes: '16 in, 18 in, 20 in' },
    { ...X('c2', 'chain', 'Silver snake', 900), category: 'Necklace', sizes: '16 in, 18 in, 20 in' },
    { ...X('c3', 'chain', 'Gold paperclip', 1200), category: 'Necklace', sizes: '16 in, 18 in, 20 in' },
    { ...X('c4', 'chain', 'Gold link', 1200), category: 'Bracelet', sizes: '6 in, 7 in, 8 in' },
    { ...X('c5', 'chain', 'Silver bangle', 900), category: 'Bracelet', sizes: '6 in, 7 in, 8 in' },
    { ...X('c6', 'chain', 'Gold anklet', 1200), category: 'Anklet', sizes: '9 in, 10 in' },
    { ...X('c7', 'chain', 'Silver anklet', 900), category: 'Anklet', sizes: '9 in, 10 in' },
    { ...X('c8', 'chain', 'Gold band', 1200), category: 'Ring', sizes: '6, 7, 8, 9' },
    { ...X('c9', 'chain', 'Silver band', 900), category: 'Ring', sizes: '6, 7, 8, 9' },
    { ...X('c10', 'chain', 'Gold drops', 1200), category: 'Earrings', sizes: 'Small, Medium' },
    { ...X('c11', 'chain', 'Silver drops', 900), category: 'Earrings', sizes: 'Small, Medium' },
    { ...X('h0', 'charm', 'Heart', 450, '♥'), color: '' },
    { ...X('h1', 'charm', 'Star', 400, '★'), color: '' },
    { ...X('h2', 'charm', 'Moon', 400, '☾'), color: '' },
    { ...X('h3', 'charm', 'Flower', 500, '✿'), color: '' },
    { ...X('h4', 'charm', 'Butterfly', 550, 'ʚɞ'), color: '' },
    { ...X('h5', 'charm', 'Emerald', 500, '●'), color: '#1f9d63' },
    { ...X('h6', 'charm', 'Ruby', 500, '●'), color: '#c4123f' },
    { ...X('h7', 'charm', 'Sapphire', 500, '●'), color: '#2450b5' },
    { ...X('h8', 'charm', 'Pearl', 450, '●'), color: '#e8dcc0' }],
  settings: [{ id: 1, banner: '', delivery: 250 }], orders: [] }; all.products[0].images = [pendant]; all.products.forEach(p => Object.assign(p, { available: true, placements: ['Special Picks for You'], subcategory: '', sku: '', badge: '' }))
  all.categories = ['Necklaces', 'Rings', 'Bracelets', 'Anklets', 'Earrings', 'Charms'].map((name, sort) => ({ id: 'k' + sort, name, parent: '', sort, active: true }))
  all.settings[0].config = {}; all.coupons = []; return all }
let data; try { data = JSON.parse(localStorage.getItem('mksDemo6')) } catch {}
data = data || seed()
const persist = () => { try { localStorage.setItem('mksDemo6', JSON.stringify(data)); return null } catch { return { message: 'Preview storage is full. Use fewer or smaller photos.' } } }
let session = null
const files = {}
function from(table) {
  let op = 'select', row, id, one = false
  const q = {
    select: () => q, order: () => q, single: () => { one = true; return q },
    insert: r => { op = 'insert'; row = r; return q }, update: r => { op = 'update'; row = r; return q },
    delete: () => { op = 'delete'; return q }, eq: (_, v) => { id = v; return q },
    then(ok, fail) {
      if (op === 'insert') (data[table] ||= []).unshift({ id: crypto.randomUUID(), ...row })
      if (op === 'update') data[table] = data[table].map(x => x.id === id ? { ...x, ...row } : x)
      if (op === 'delete') data[table] = data[table].filter(x => x.id !== id)
      const error = op === 'select' ? null : persist()
      return Promise.resolve({ data: structuredClone(one ? data[table][0] : table === 'coupons' ? data.coupons || [] : table === 'categories' ? [...data[table]].sort((a, b) => a.sort - b.sort) : data[table]), error }).then(ok, fail)
    }
  }
  return q
}
async function rpc(name, a) {
  if (name === 'is_admin') return { data: !!session }
  const coupon = (data.coupons || []).find(c => c.active && c.id === (a.p_code || a.p_coupon))
  if (name === 'check_coupon') return { data: coupon?.percent || 0 }
  const lines = []
  for (const i of a.p_items) {
    if (i.product_id) {
      const p = data.products.find(x => x.id === i.product_id)
      if (!p || p.stock < i.qty) return { error: { message: 'An item is out of stock' } }
      lines.push({ ...i, name: p.name, price: p.sale_price || p.price })
    } else {
      const parts = i.parts.map(id => data.parts.find(x => x.id === id))
      lines.push({ ...i, name: 'Custom: ' + parts.map(p => p.name).join(', '), price: parts.reduce((s, p) => s + p.price, i.engraving ? data.settings[0].config.engravingFee ?? 300 : 0) })
    }
  }
  lines.forEach(l => { const p = data.products.find(x => x.id === l.product_id); if (p) p.stock -= l.qty })
  const delivery = data.settings[0].delivery, id = crypto.randomUUID()
  data.orders.unshift({ id, name: a.p_name, phone: a.p_phone, address: a.p_address, items: lines, status: 'New', total: Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * (1 - (coupon?.percent || 0) / 100)) + delivery })
  persist(); return { data: id }
}
export const demoDb = {
  from, rpc,
  auth: { getSession: async () => ({ data: { session } }), signInWithPassword: async () => { session = {}; return {} }, signOut: async () => { session = null } },
  storage: { from: () => ({
    upload: (path, file) => new Promise(done => { const r = new FileReader(); r.onload = () => { files[path] = r.result; done({}) }; r.readAsDataURL(file) }),
    getPublicUrl: path => ({ data: { publicUrl: files[path] } }) }) }
}
