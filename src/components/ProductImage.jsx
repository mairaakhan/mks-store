export default function ProductImage({ src, alt }) {
  return <div className="pic">{src ? <img src={src} alt={alt} loading="lazy" /> : <span>◇</span>}</div>
}
