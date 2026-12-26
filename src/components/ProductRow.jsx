import ProductCard from './ProductCard'
export default function ProductRow({ title, list }) {
  if (!list.length) return null
  return <section className="px-[5vw] py-16"><h2 className="mb-8 text-center !text-3xl">{title}</h2>
    <div className="grid grid-cols-2 gap-5 md:grid-cols-4">{list.slice(0, 8).map(p => <ProductCard key={p.id} p={p} />)}</div></section>
}
