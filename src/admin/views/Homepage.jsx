import { db } from '../../lib/supabase'
import { TEXT } from '../../lib/defaults'
import { check } from '../api'
import ImageSlot from '../ImageSlot'
import pendant from '../../assets/heart-pendant.webp'
import { Field, Check } from '../ui'
const fields = [['heroTitle', 'Hero heading'], ['heroText', 'Hero line'], ['statementText', 'Line under the second section heading'], ['footer', 'Footer line'], ['wrapText', 'Wrapped with care: text']]
export default function Homepage({ sections, config, saveConfig, run, settings }) {
  const set = next => saveConfig({ sections: next })
  const move = (i, j) => { if (!sections[j]) return; const n = [...sections];[n[i], n[j]] = [n[j], n[i]]; set(n) }
  const change = (i, row) => set(sections.map((s, k) => k === i ? { ...s, ...row } : s))
  function save(e) {
    e.preventDefault()
    const f = new FormData(e.target), next = { ...config }
    fields.forEach(([k]) => next[k] = f.get(k).trim())
    run(check(db.from('settings').update({ banner: f.get('banner').trim(), config: next }).eq('id', 1)))
  }
  return <>
    <h3>Pictures</h3><div className="slots">
      <ImageSlot label="Wrapped with care" w={1000} h={1250} value={config.wrapImage} fit={config.wrapFit} run={run} note="Portrait photo, shown in an arch." onImage={url => saveConfig({ wrapImage: url })} onFit={v => saveConfig({ wrapFit: v })} />
      <ImageSlot label="Hero necklace" w={700} h={1200} value={config.heroImage || pendant} run={run} note="Transparent PNG, chain touching the top edge." onImage={url => saveConfig({ heroImage: url })} />
    </div>
    {config.heroImage && <button onClick={() => saveConfig({ heroImage: '' })}>Use the original hero necklace</button>}<h3>Text</h3>
    <form onSubmit={save} className="pform" key={JSON.stringify([settings.banner, fields.map(([k]) => config[k]), ])}>
      <Field label="Announcement bar"><input name="banner" defaultValue={settings.banner || ''} /></Field>
      {fields.map(([k, l]) => <Field key={k} label={l}><textarea name={k} rows={k === 'about' ? 4 : 1} defaultValue={config[k] || TEXT[k]} /></Field>)}
      <button className="on">Save website content</button>
    </form>
    <h3>Sections</h3>{sections.map((s, i) => <div className="item" key={s.key}>
      {s.key === 'hero' ? <span>Hero</span> : <input key={s.title} defaultValue={s.title} aria-label="Section title" onBlur={e => e.target.value !== s.title && change(i, { title: e.target.value })} />}
      <Check label="Visible" checked={s.visible} onChange={e => change(i, { visible: e.target.checked })} />
      <button onClick={() => move(i, i - 1)}>↑</button><button onClick={() => move(i, i + 1)}>↓</button></div>)}
  </>
}
