import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

export type Placed = { key: number; part: any; t: number }
const SHAPES: Record<string, string> = {
  Necklace: 'M30 20 C60 340 340 340 370 20',
  Bracelet: 'M200 70 a150 105 0 1 1 -.1 0',
  Anklet: 'M200 90 a175 80 0 1 1 -.1 0',
  Ring: 'M200 80 a95 95 0 1 1 -.1 0',
  Earrings: 'M110 30 L110 300',
}

// The design board. Charms can be dragged anywhere along the piece (or moved with the arrow keys).
export default function Stage({ type, metal, items, setItems, engraving }: { type: string; metal: string; items: Placed[]; setItems: (f: (c: Placed[]) => Placed[]) => void; engraving: string }) {
  const svg = useRef<SVGSVGElement>(null), path = useRef<SVGPathElement>(null)
  const [points, setPoints] = useState<{ x: number; y: number }[]>([])
  const [active, setActive] = useState<number | null>(null)
  const dragging = useRef(false)
  const d = SHAPES[type] || SHAPES.Necklace
  useLayoutEffect(() => {
    const p = path.current!, len = p.getTotalLength()
    setPoints(Array.from({ length: 201 }, (_, i) => p.getPointAtLength((len * i) / 200)))
  }, [d])
  const move = (key: number, t: number) => setItems(c => c.map(x => x.key === key ? { ...x, t: Math.max(0, Math.min(1, t)) } : x))
  const drag = (e: PointerEvent) => {
    if (!dragging.current || active === null) return
    const m = svg.current!.getScreenCTM()!.inverse(), at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m)
    let best = 0, dist = Infinity
    points.forEach((p, i) => { const n = (p.x - at.x) ** 2 + (p.y - at.y) ** 2; if (n < dist) { dist = n; best = i } })
    move(active, best / 200)
  }
  const keys = (e: KeyboardEvent, c: Placed) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(c.key, c.t - .03) }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(c.key, c.t + .03) }
    if (e.key === 'Delete' || e.key === 'Backspace') setItems(l => l.filter(x => x.key !== c.key))
  }
  const line = { fill: 'none', stroke: metal, strokeWidth: type === 'Ring' ? 12 : 5, strokeDasharray: type === 'Ring' || type === 'Earrings' ? undefined : '9 3', strokeLinecap: 'round' as const }
  const twin = type === 'Earrings'
  const charm = (c: Placed, dx = 0) => {
    const p = points[Math.round(c.t * 200)]
    if (!p) return null
    return <g key={c.key + ':' + dx} transform={`translate(${p.x + dx} ${p.y})`} tabIndex={dx ? -1 : 0} role="button" aria-label={`${c.part.name}. Drag or use arrow keys to move`}
      className={`charm ${active === c.key ? 'picked' : ''}`} onFocus={() => setActive(c.key)} onKeyDown={e => keys(e, c)}
      onPointerDown={e => { dragging.current = true; setActive(c.key); svg.current!.setPointerCapture(e.pointerId) }}>
      <g transform="scale(1.5)"><g className="dangle"><circle cy="5" r="6" fill="none" stroke={metal} strokeWidth="2.5" />
        <circle cy="30" r="24" fill="transparent" className="halo" />
        {c.part.images?.[0] ? <image href={c.part.images[0]} x="-23" y="9" width="46" height="46" />
          : <text y="45" fontSize="40" textAnchor="middle" fill={c.part.color || metal}>{c.part.glyph}</text>}</g></g>
    </g>
  }
  const chosen = items.find(c => c.key === active)
  return <div>
    <svg ref={svg} viewBox="0 0 400 400" className="board" onPointerMove={drag} onPointerUp={() => { dragging.current = false }} onPointerCancel={() => { dragging.current = false }} aria-label="Your design">
      <path ref={path} d={d} {...line} />
      {twin && <path d="M290 30 L290 300" {...line} />}
      {items.map(c => charm(c))}
      {twin && items.map(c => charm(c, 180))}
      <text x="200" y="390" textAnchor="middle" fontSize="18" fontStyle="italic">{engraving}</text>
    </svg>
    <p className="min-h-10 text-center text-sm">{chosen
      ? <button onClick={() => { setItems(l => l.filter(x => x.key !== chosen.key)); setActive(null) }}>Remove {chosen.part.name}</button>
      : items.length ? 'Drag a charm to move it ✨' : 'Tap a charm to add it ✨'}</p>
  </div>
}
