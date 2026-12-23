import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/liquid-glass.css'
import './styles/portfolio.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
