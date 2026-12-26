import { useRef } from 'react'
import { Link } from 'react-router-dom'
import photo from '../assets/hero-necklaces.jpg'
import './wrapped.css'

export default function WrappedSection({ title, text, image, fit }) {
  const frame = useRef(null)
  const move = e => {
    const r = frame.current.getBoundingClientRect()
    frame.current.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * 16 + 'px')
    frame.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * 16 + 'px')
  }
  const seal = 'WRAPPED WITH CARE ✦ MKS. ✦ WRAPPED WITH CARE ✦ MKS. ✦ '
  return <section className="care">
    <div className="care-copy">
      <p className="eyebrow">Made for gifting</p>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link to="/Women" className="btn pill">Shop the collection</Link>
    </div>
    <div className="care-art" onPointerMove={move} onPointerLeave={() => { frame.current.style.setProperty('--px', '0px'); frame.current.style.setProperty('--py', '0px') }}>
      <div ref={frame} className="arch">
        <img src={image || photo} alt="MKS packaging" style={{ objectFit: !image || fit === 'fill' ? 'cover' : 'contain' }} />
      </div>
      <svg className="seal" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="seal-ring" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" /></defs>
        <circle cx="60" cy="60" r="60" fill="#000" /><text><textPath href="#seal-ring">{seal}</textPath></text><text x="60" y="68" textAnchor="middle" className="mks">MKS.</text></svg>
    </div>
  </section>
}
