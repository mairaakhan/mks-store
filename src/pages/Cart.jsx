import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../lib/supabase'
import { useStore } from '../context/StoreContext'
import { rs } from '../lib/format'
import CartLines from '../components/CartLines'
import '../components/cart.css'

export default function Cart() {
  const { cart, setCart, settings, reload } = useStore()
  const [code, setCode] = useState(''), [pct, setPct] = useState(0), [hint, setHint] = useState('')
  const [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [placed, setPlaced] = useState('')
  const sub = cart.reduce((a, x) => a + x.price * x.qty, 0), discount = Math.round(sub * pct / 100)
  async function apply() {
    const { data } = await db.rpc('check_coupon', { p_code: code })
    setPct(data || 0); setHint(data ? data + '% off applied' : 'That code is not valid')
  }
  async function order(e) {
    e.preventDefault(); setBusy(true); setMsg('')
    const f = Object.fromEntries(new FormData(e.target))
    const address = [f.address, f.city, f.province, f.postal, f.email && 'Email: ' + f.email, f.notes && 'Note: ' + f.notes].filter(Boolean).join(', ')
    const { data, error } = await db.rpc('place_order', { p_name: f.name, p_phone: f.phone, p_address: address, p_coupon: pct ? code : null,
      p_items: cart.map(({ product_id, size, parts, positions, engraving, qty }) => ({ product_id, size, parts, positions, engraving, qty })) })
    setBusy(false)
    if (error) return setMsg(error.message)
    setCart([]); setPlaced(data.slice(0, 8).toUpperCase()); window.scrollTo(0, 0); reload()
  }
  if (placed) return <div className="py-20 text-center"><h1>Thank you ♡</h1><p>Your order <b>{placed}</b> is placed. We will contact you to confirm it.</p><Link to="/" className="underline">Continue shopping</Link></div>
  if (!cart.length) return <div className="py-20 text-center"><h1>Your bag is empty</h1><Link to="/" className="underline">Explore the collection</Link></div>
  const field = (name, label, props, wide) => <label className={wide ? 'wide' : ''}>{label}<input name={name} {...props} /></label>
  return <div className="checkout">
    <form onSubmit={order}><h1>Checkout</h1>
      <fieldset><legend>Contact</legend>{field('name', 'Full name', { required: true, autoComplete: 'name' })}
        {field('phone', 'Phone', { required: true, type: 'tel', pattern: '[0-9+ \\-]{10,16}', placeholder: '03XX XXXXXXX', autoComplete: 'tel' })}
        {field('email', 'Email (optional)', { type: 'email', autoComplete: 'email' }, true)}</fieldset>
      <fieldset><legend>Delivery</legend>{field('address', 'Street address', { required: true, autoComplete: 'street-address' }, true)}
        {field('city', 'City', { required: true })}<label>Province<select name="province" required defaultValue=""><option value="" disabled>Select</option>{['Sindh', 'Punjab', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad', 'Gilgit-Baltistan', 'Azad Kashmir'].map(p => <option key={p}>{p}</option>)}</select></label>
        {field('postal', 'Postal code (optional)')}<label className="wide">Order note (optional)<textarea name="notes" rows="2" /></label></fieldset>
      <fieldset><legend>Payment</legend><label className="wide !flex !items-center gap-2"><input type="radio" defaultChecked className="!w-auto" /> Cash on delivery</label></fieldset>
      {msg && <p role="alert">{msg}</p>}<button className="solid" disabled={busy}>{busy ? 'Placing order…' : 'Place order · ' + rs(sub - discount + settings.delivery)}</button>
    </form>
    <div className="receipt"><h3>Order summary</h3><CartLines />
      <div className="coupon"><input placeholder="Coupon code" aria-label="Coupon code" value={code} onChange={e => { setCode(e.target.value.toUpperCase()); setPct(0); setHint('') }} /><button type="button" onClick={apply}>Apply</button></div>
      <p role="status">{hint}</p><p className="sum"><span>Subtotal</span><span>{rs(sub)}</span></p>{discount > 0 && <p className="sum"><span>Discount</span><span>-{rs(discount)}</span></p>}
      <p className="sum"><span>Delivery</span><span>{rs(settings.delivery)}</span></p><p className="sum text-xl"><b>Total</b><b>{rs(sub - discount + settings.delivery)}</b></p></div>
  </div>
}
