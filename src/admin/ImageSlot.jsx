import { useState } from 'react'
import { upload } from './api'
// One picture with its best size, a preview in the same shape as the website, and a fit choice.
export default function ImageSlot({ label, value, w, h, fit, note, run, onImage, onFit }) {
  const [info, setInfo] = useState('')
  function pick(file) {
    if (!file) return
    run((async () => {
      const img = await createImageBitmap(file)
      const same = Math.abs(img.width / img.height - w / h) < 0.15
      setInfo(`Your picture is ${img.width} × ${img.height} px. ` + (img.width < w * 0.6 ? 'It is small and may look blurry. ' : '') + (same ? 'The shape fits well ✓' : 'The shape is different. Use “Show whole picture” so nothing is cut.'))
      await onImage(await upload(file))
    })())
  }
  return <div className="slot">
    <b>{label}</b><small>Best size: {w} × {h} px (width × height). {note}</small>
    <div className="frame" style={{ aspectRatio: `${w} / ${h}` }}>{value ? <img src={value} alt="" style={{ objectFit: fit === 'fill' ? 'cover' : 'contain' }} /> : <span>No picture yet</span>}</div>
    <label className="field">Change picture<input type="file" accept="image/*" onChange={e => pick(e.target.files[0])} /></label>
    {onFit && <select value={fit || 'whole'} onChange={e => onFit(e.target.value)} aria-label={label + ' fit'}><option value="whole">Show whole picture</option><option value="fill">Fill the frame (may crop)</option></select>}
    {info && <small role="status">{info}</small>}
  </div>
}
