import { Link } from 'react-router-dom'
import { ArrowUpRight, Crown, Gem, Sparkles } from 'lucide-react'

const cards = [
  { to: '/Women', title: 'Women', text: 'Delicate chains, rings and drops.', Icon: Gem },
  { to: '/Men', title: 'Men', text: 'Clean chains and bold signets.', Icon: Crown },
  { to: '/customize', title: 'Customize', text: 'Your charms, your story.', Icon: Sparkles },
]

export default function CollectionCards({ title: heading = 'Find your sparkle' }: { title?: string }) {
  return <section className="px-[5vw] py-20">
    <h2 className="mb-8 text-center !text-3xl">{heading}</h2>
    <div className="grid gap-5 md:grid-cols-3">
      {cards.map(({ to, title, text, Icon }) => <Link key={to} to={to}
        className="group flex min-h-80 flex-col items-center justify-center gap-4 rounded-t-[10rem] rounded-b-3xl border border-black bg-white p-8 text-center text-black transition duration-500 hover:-translate-y-3 hover:bg-black hover:text-white hover:shadow-2xl focus-visible:-translate-y-3">
        <Icon size={64} strokeWidth={1} className="transition duration-500 group-hover:scale-125 group-hover:rotate-12" />
        <h3 className="!text-3xl">{title}</h3><p className="text-sm opacity-70">{text}</p>
        <span className="inline-flex items-center gap-2 text-sm">Explore <ArrowUpRight size={16} className="transition group-hover:translate-x-2 group-hover:-translate-y-1" /></span>
      </Link>)}
    </div>
  </section>
}
