import { useEffect, useRef, type ReactNode } from 'react'

// Holds a section in place once it has been read, so the next one slides over it.
export default function Stack({ z, className = '', children }: { z: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    const set = () => {
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 0
      el.style.top = Math.min(nav, window.innerHeight - el.offsetHeight) + 'px'
    }
    const ro = new ResizeObserver(set)
    ro.observe(el)
    window.addEventListener('resize', set)
    return () => { ro.disconnect(); window.removeEventListener('resize', set) }
  }, [])
  return <div ref={ref} className={`sticky ${className}`} style={{ zIndex: z }}>{children}</div>
}
