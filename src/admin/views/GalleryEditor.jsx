import { DEFAULT_GALLERY } from '../../lib/gallery'
import ImageSlot from '../ImageSlot'
// Every change here is saved straight away and shows on the home page.
export default function GalleryEditor({ config, saveConfig, run }) {
  const cards = config.gallery || DEFAULT_GALLERY
  const persist = next => saveConfig({ gallery: next })
  const change = (i, row) => persist(cards.map((x, k) => k === i ? { ...x, ...row } : x))
  const move = i => { const n = [...cards];[n[i - 1], n[i]] = [n[i], n[i - 1]]; persist(n) }
  return <>
    <p>These are the moving pictures in the “Explore the collection” section on the home page. Click a card’s picture button to change it.</p>
    {cards.map((c, i) => <div className="item" key={i + c.title}>
      <ImageSlot label={`Card ${i + 1}`} w={1200} h={810} value={c.image} fit={c.fit} run={run} onImage={url => change(i, { image: url })} onFit={v => change(i, { fit: v })} />
      <span className="pform"><label className="field">Title (also the category it opens)<input defaultValue={c.title} onBlur={e => e.target.value !== c.title && change(i, { title: e.target.value })} /></label>
        <label className="field">Short text<input defaultValue={c.caption} onBlur={e => e.target.value !== c.caption && change(i, { caption: e.target.value })} /></label></span>
      {i > 0 && <button onClick={() => move(i)}>Move up</button>}
      {cards.length > 1 && <button onClick={() => persist(cards.filter((_, k) => k !== i))}>Remove</button>}</div>)}
    <div className="row"><button className="on" onClick={() => persist([...cards, { title: 'New card', caption: 'Write a short line here.', image: DEFAULT_GALLERY[0].image }])}>Add a card</button>
      <button onClick={() => persist(DEFAULT_GALLERY)}>Reset to the original cards</button></div>
  </>
}
