import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import CollectionCards from '@/components/CollectionCards'
import Stack from '@/components/Stack'
// @ts-ignore
import ProductRow from '@/components/ProductRow'
// @ts-ignore
import { useStore } from '@/context/StoreContext'
import { mergeSections, TEXT } from '@/lib/defaults.js'
// @ts-ignore
import WrappedSection from '@/components/WrappedSection'
// @ts-ignore
import { Birthstone, Marquee, Reveal } from '@/components/Extras'
import { fitCard } from '@/lib/fitCard.js'
import Hero from '@/components/Hero'
import { ArcGallery, type ArcItem } from '@/components/ui/arc-gallery'
import { DEFAULT_GALLERY, fallback } from '@/lib/gallery.js'

export default function Home() {
  const { products, categories, settings } = useStore()
  const config = settings.config || {}
  const cards: { title: string; caption: string; image: string }[] = config.gallery || DEFAULT_GALLERY
  const signature = JSON.stringify(cards)
  const [fitted, setFitted] = useState<Record<string, string>>({})
  // Prepare each card picture; one that fails to load is replaced with the store's own.
  useEffect(() => { cards.forEach((c: any) => {
    const save = (u: string) => setFitted(f => ({ ...f, [c.image + c.fit]: u }))
    fitCard(c.image, c.fit === 'fill').then(save as any, () => save(fallback))
  }) }, [signature])
  const items = useMemo<ArcItem[]>(() => cards.map(c => ({ ...c, image: fitted[c.image + (c as any).fit] || (fallback as string), href: `#/Women?cat=${encodeURIComponent(c.title)}` })), [signature, fitted])
  const off = categories.filter((c: any) => !c.active).map((c: any) => c.name)
  const live = products.filter((p: any) => p.active && !off.includes(p.category))
  const inPlace = (x: string) => live.filter((p: any) => p.placements?.includes(x))
  const saved: any[] = config.sections || []
  const sections = mergeSections(saved).filter((x: any) => x.visible)
  const render = ({ key, title }: any) => {
    if (key === 'hero') return <Hero />
    if (key === 'statement') return <div className="flex min-h-[60svh] flex-col justify-center rounded-t-[2.5rem] bg-white px-5 text-center shadow-[0_-18px_40px_-20px_rgba(0,0,0,.25)]"><h2 className="!text-3xl">{title}</h2><p className="text-neutral-500">{config.statementText || TEXT.statementText}</p></div>
    if (key === 'gallery') return items.length > 0 && <ArcGallery pinned split={0} curve={0.4} parallax={0.5} items={items} className="bg-[#efefef] text-black" accent="#0a0a0a" ink="rgba(10,10,10,0.6)" titleWeight={400} captionWeight={300}
      cursor={<span className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-white"><ArrowUpRight /></span>}>
      <h2 className="absolute inset-x-0 top-[6svh] px-5 text-center !text-3xl">{title}</h2></ArcGallery>
    if (key === 'marquee') return <Marquee text={title} />
    if (key === 'birth') return <Birthstone title={title} />
    if (key === 'wrap') return <WrappedSection fit={config.wrapFit} title={title} text={config.wrapText || TEXT.wrapText} image={config.wrapImage} />
    if (key === 'cards') return <CollectionCards title={title === 'Collection cards' ? undefined : title} />
    const place: Record<string, string> = { picks: 'Special Picks for You', featured: 'Homepage', new: 'New Arrivals', best: 'Best Sellers', sale: 'Sale Section' }
    const list = key === 'sale' ? live.filter((p: any) => p.sale_price || p.placements?.includes('Sale Section')) : inPlace(place[key])
    return <ProductRow title={title} list={list} />
  }
  // Only the first two sections overlap.
  const [first, second, ...rest] = sections
  return <>
    <div className="relative">{first && <Stack z={1}>{render(first)}</Stack>}{second && <div className="relative z-[2] bg-white">{render(second)}</div>}</div>
    {rest.map(s => <div key={s.key} className="relative z-[3] bg-white">{s.key === 'gallery' ? render(s) : <Reveal>{render(s)}</Reveal>}</div>)}
  </>
}
