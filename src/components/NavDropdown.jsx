import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
export default function NavDropdown({ label }) {
  const cats = useStore().categories.filter(c => c.active && !c.parent).map(c => c.name)
  return <div className="dd"><Link to={'/' + label}>{label} ▾</Link>
    <div>{cats.map(c => <Link key={c} to={`/${label}?cat=${c}`}>{c}</Link>)}</div></div>
}
