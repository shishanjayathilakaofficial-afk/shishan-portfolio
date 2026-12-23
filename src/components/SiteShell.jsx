import { useEffect, useState } from 'react'
import Backdrop from './Backdrop'
import Navbar from './Navbar'
import { useContent } from '../context/ContentContext'

export default function SiteShell({ children }) {
  const { loading, error } = useContent()
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('pf-theme-v2')
    return saved === 'light' || saved === 'dark' ? saved : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pf-theme-v2', theme)
  }, [theme])

  return (
    <div className="pf-app">
      <Backdrop />
      <Navbar theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <main className="pf-main">
        {error ? <p className="pf-banner">{error} — showing fallback content.</p> : null}
        {loading ? <p className="pf-banner">Loading portfolio…</p> : null}
        {children}
      </main>
    </div>
  )
}
