import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/app.css'
import './styles/scale.css'
import App from './App'
import { caiPhimSo } from './ui/phim-so'

caiPhimSo()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
