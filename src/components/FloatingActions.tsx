import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUp, MessageCircle, Phone } from 'lucide-react'
// @ts-ignore
import { useStore } from '@/context/StoreContext'

export default function FloatingActions() {
  const [up, setUp] = useState(false), [note, setNote] = useState(false)
  const { pathname } = useLocation()
  const WHATSAPP_NUMBER = (useStore().settings.config?.whatsapp || '').replace(/\D/g, '')
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  useEffect(() => {
    const on = () => setUp(window.scrollY > 400)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const chat = () => {
    if (WHATSAPP_NUMBER) return void window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi Maira Khan Store, I need some help.')}`, '_blank', 'noopener')
    setNote(true); setTimeout(() => setNote(false), 2500)
  }
  return <div className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-3">
    {note && <p role="status" className="rounded-full bg-black px-4 py-2 text-sm text-white shadow-lg">WhatsApp support is coming soon</p>}
    {up && <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" className="flex h-12 w-12 items-center justify-center !rounded-full !border !border-black !bg-white !p-0 !text-black shadow-lg"><ArrowUp size={20} /></button>}
    <button onClick={chat} aria-label="WhatsApp support" className="wa relative flex h-14 w-14 items-center justify-center !rounded-full !border-0 !bg-[#25D366] !p-0 !text-white shadow-xl">
      <MessageCircle size={32} /><Phone size={13} fill="currentColor" className="absolute" /></button>
  </div>
}
