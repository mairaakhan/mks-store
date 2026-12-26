import { db } from '../../lib/supabase'
import { check } from '../api'
import { Field } from '../ui'
const extra = [['whatsapp', 'WhatsApp number (e.g. 923001234567)'], ['instagram', 'Instagram link'], ['facebook', 'Facebook link'], ['tiktok', 'TikTok link']]
export default function Settings({ settings, run, }) {
  function save(e) {
    e.preventDefault()
    const f = new FormData(e.target), config = { ...settings.config }
    extra.forEach(([k]) => { const v = f.get(k).trim(); config[k] = v && k !== 'whatsapp' && !/^https?:/.test(v) ? 'https://' + v : v.replace(/^http:/, 'https:') })
    run(check(db.from('settings').update({ delivery: Math.max(0, +f.get('delivery')), config }).eq('id', 1)))
  }
  return <><form onSubmit={save} className="pform" key={JSON.stringify([settings.delivery, extra.map(([k]) => settings.config?.[k])])}><Field label="Delivery charge (Rs.)"><input name="delivery" type="number" min="0" defaultValue={settings.delivery} /></Field>
    {extra.map(([k, l]) => <Field key={k} label={l}><input name={k} defaultValue={settings.config?.[k] || ''} /></Field>)}<button className="on">Save settings</button></form></>
}
