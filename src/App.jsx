import { useLocation, Routes, Route } from 'react-router-dom'
import { useStore } from './context/StoreContext'
import AnnouncementBar from './components/AnnouncementBar'
import Footer from './components/Footer'
import FloatingActions from './components/FloatingActions'
import CartDrawer from './components/CartDrawer'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Women from './pages/Women'
import Men from './pages/Men'
import ProductPage from './pages/ProductPage'
import Customize from './pages/Customize'
import Cart from './pages/Cart'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'
export default function App() {
  const { error } = useStore()
  const path = useLocation().pathname
  const home = path === '/', admin = path === '/admin'
  return <>{!admin && <AnnouncementBar />}{!admin && <Navbar />}<main style={home ? { padding: 0 } : undefined}>{error && <p role="alert">{error}</p>}<Routes>
    <Route path="/" element={<Home />} />
    <Route path="/Women" element={<Women />} />
    <Route path="/Men" element={<Men />} />
    <Route path="/product/:id" element={<ProductPage />} />
    <Route path="/customize" element={<Customize />} />
    <Route path="/cart" element={<Cart />} />
    <Route path="/admin" element={<Admin />} />
    <Route path="*" element={<NotFound />} />
  </Routes></main>{!admin && <><Footer /><FloatingActions /><CartDrawer /></>}</>
}
