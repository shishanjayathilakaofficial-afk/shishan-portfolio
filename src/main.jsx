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

const bootEl = document.getElementById('pf-boot')
if (bootEl) {
  requestAnimationFrame(() => {
    bootEl.classList.add('is-done')
    window.setTimeout(() => bootEl.remove(), 260)
  })
}
