import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './styles/index.css'
import { StoreProvider } from './context/StoreContext'

createRoot(document.getElementById('root')).render(<HashRouter><StoreProvider><App /></StoreProvider></HashRouter>)
