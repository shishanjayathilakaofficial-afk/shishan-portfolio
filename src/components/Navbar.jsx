import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'
import { navForSections } from '../lib/nav'

function resolveActiveNavPath(pathname, miniProjects) {
  if (pathname === '/') return '/'
  if (pathname.startsWith('/skills/')) return '/skills'
  if (pathname.startsWith('/technologies/')) return '/technologies'
  if (pathname.startsWith('/projects/')) {
    const id = decodeURIComponent(pathname.slice('/projects/'.length))
    const isMini = (miniProjects || []).some((p) => p.id === id)
    return isMini ? '/mini-projects' : '/corporate'
  }
  return pathname
}

export default function Navbar({ theme, onToggleTheme }) {
  const { profile, sections, miniProjects } = useContent()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const navRef = useRef(null)
  const linksWrapRef = useRef(null)
  const linkRefs = useRef({})
  const [pill, setPill] = useState({ left: 0, top: 0, width: 0, height: 0, visible: false, ready: false })
  const [gliding, setGliding] = useState(false)
  const glideTimerRef = useRef(null)
  const prevActiveRef = useRef(location.pathname)

  const links = navForSections(sections)
  const activePath = resolveActiveNavPath(location.pathname, miniProjects)

  useEffect(() => {
    if (prevActiveRef.current === activePath) return
    prevActiveRef.current = activePath
    setGliding(true)
    if (glideTimerRef.current) window.clearTimeout(glideTimerRef.current)
    glideTimerRef.current = window.setTimeout(() => setGliding(false), 380)
  }, [activePath])

  useEffect(() => {
    return () => {
      if (glideTimerRef.current) window.clearTimeout(glideTimerRef.current)
    }
  }, [])

  const measurePill = useCallback(() => {
    const wrap = linksWrapRef.current
    const activeEl = linkRefs.current[activePath]
    if (!wrap || !activeEl || window.innerWidth <= 1120) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev))
      return
    }
    const left = activeEl.offsetLeft
    const top = activeEl.offsetTop
    const width = activeEl.offsetWidth
    const height = activeEl.offsetHeight
    if (!width || !height) return
    setPill((prev) => ({
      left,
      top,
      width,
      height,
      visible: true,
      ready: prev.visible,
    }))
  }, [activePath])

  useLayoutEffect(() => {
    measurePill()
    const raf = window.requestAnimationFrame(measurePill)
    return () => window.cancelAnimationFrame(raf)
  }, [measurePill, links.length])

  useEffect(() => {
    const wrap = linksWrapRef.current
    window.addEventListener('resize', measurePill)
    let ro
    if (wrap && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measurePill)
      ro.observe(wrap)
    }
    return () => {
      window.removeEventListener('resize', measurePill)
      if (ro) ro.disconnect()
    }
  }, [measurePill])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onPointerDown(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  return (
    <header className="pf-nav-wrap">
      <nav ref={navRef} className="lg lg--capsule pf-nav" aria-label="Primary">
        <Link to="/" className="pf-brand" onClick={() => setOpen(false)}>
          <span className="pf-brand__dot" />
          <span className="pf-brand__name">{profile.name}</span>
        </Link>

        <div ref={linksWrapRef} className={`pf-nav__links ${open ? 'is-open' : ''}`}>
          <span
            className={`pf-nav__pill ${pill.visible ? 'is-visible' : ''} ${pill.ready ? 'is-animated' : ''} ${gliding ? 'is-gliding' : ''}`}
            style={{
              width: `${pill.width}px`,
              height: `${pill.height}px`,
              transform: `translate3d(${pill.left}px, ${pill.top}px, 0) ${gliding ? 'scaleX(1.06) scaleY(1.07)' : 'scale(1)'}`,
            }}
            aria-hidden="true"
          />
          {links.map((link) => {
            const isMatched = activePath === link.path
            return (
              <NavLink
                key={link.id}
                ref={(el) => {
                  if (el) linkRefs.current[link.path] = el
                  else delete linkRefs.current[link.path]
                }}
                to={link.path}
                end={link.path === '/'}
                className={({ isActive }) =>
                  `pf-nav__link ${isActive || isMatched ? 'is-active' : ''}`
                }
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            )
          })}
        </div>

        <div className="pf-nav__actions">
          <button
            type="button"
            className="lg-toolbar__btn"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={onToggleTheme}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <button
            type="button"
            className="lg-toolbar__btn pf-nav__menu"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'x' : 'grid'} />
          </button>
        </div>
      </nav>
    </header>
  )
}
