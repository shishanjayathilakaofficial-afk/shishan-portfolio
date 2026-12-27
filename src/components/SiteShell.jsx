import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Backdrop from './Backdrop'
import IosSpinner from './IosSpinner'
import LoadingSkeleton from './LoadingSkeleton'
import Navbar from './Navbar'
import { useContent } from '../context/ContentContext'

const TRANSITION_MS = 350

const REVEAL_SELECTOR = [
  '.pf-section-head',
  '.pf-page-head',
  '.pf-stat',
  '.pf-project',
  '.pf-skill',
  '.pf-tech-card',
  '.pf-li-exp__card',
  '.pf-li-exp--hero',
  '.pf-about__card',
  '.pf-contact__card',
  '.pf-case-hero',
  '.pf-case-panel',
  '.pf-case-metric',
  '.pf-detail-hero',
  '.pf-rel-chip',
].join(', ')

function getRouteMeta(pathname) {
  if (pathname === '/') return { index: 0, depth: 0, variant: 'home' }
  if (pathname === '/corporate') return { index: 1, depth: 1, variant: 'section' }
  if (pathname.startsWith('/projects/')) return { index: 1, depth: 2, variant: 'detail' }
  if (pathname === '/mini-projects') return { index: 2, depth: 1, variant: 'section' }
  if (pathname === '/experience') return { index: 3, depth: 1, variant: 'section' }
  if (pathname === '/skills') return { index: 4, depth: 1, variant: 'section' }
  if (pathname.startsWith('/skills/')) return { index: 4, depth: 2, variant: 'detail' }
  if (pathname === '/technologies') return { index: 5, depth: 1, variant: 'section' }
  if (pathname.startsWith('/technologies/')) return { index: 5, depth: 2, variant: 'detail' }
  if (pathname === '/about') return { index: 6, depth: 1, variant: 'section' }
  if (pathname === '/contact') return { index: 7, depth: 1, variant: 'section' }
  if (pathname === '/cv') return { index: 6, depth: 2, variant: 'cv' }
  return { index: 0, depth: 1, variant: 'section' }
}

function getTransitionKind(prevPath, nextPath) {
  if (!prevPath || prevPath === nextPath) return 'fade'
  const prev = getRouteMeta(prevPath)
  const next = getRouteMeta(nextPath)
  if (next.depth > prev.depth) return 'push'
  if (next.depth < prev.depth) return 'pop'
  if (next.index > prev.index) return 'forward'
  if (next.index < prev.index) return 'back'
  return 'fade'
}

export default function SiteShell({ renderRoutes, children }) {
  const { initialLoading, syncing, error } = useContent()
  const location = useLocation()

  const activeLocRef = useRef(location)
  const enterLayerRef = useRef(null)
  const lastScrollYRef = useRef(0)
  const timerRef = useRef(null)
  const seqRef = useRef(0)

  const [showSyncPill, setShowSyncPill] = useState(false)
  const [transition, setTransition] = useState({
    id: 0,
    kind: 'fade',
    exiting: null,
  })

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('pf-theme-v2')
    return saved === 'light' || saved === 'dark' ? saved : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('pf-theme-v2', theme)
  }, [theme])

  // Only show the floating iOS syncing capsule if background sync lasts > 450ms
  useEffect(() => {
    if (!syncing || initialLoading) {
      setShowSyncPill(false)
      return undefined
    }
    const id = window.setTimeout(() => setShowSyncPill(true), 450)
    return () => window.clearTimeout(id)
  }, [syncing, initialLoading])

  useEffect(() => {
    function onScroll() {
      lastScrollYRef.current = window.scrollY || 0
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  useLayoutEffect(() => {
    const prevLoc = activeLocRef.current
    if (prevLoc.pathname === location.pathname) {
      activeLocRef.current = location
      return
    }

    const kind = getTransitionKind(prevLoc.pathname, location.pathname)
    const savedScrollY = lastScrollYRef.current
    seqRef.current += 1
    const nextId = seqRef.current

    activeLocRef.current = location

    if (timerRef.current) window.clearTimeout(timerRef.current)

    setTransition({
      id: nextId,
      kind,
      exiting: {
        id: nextId,
        location: prevLoc,
        scrollY: savedScrollY,
      },
    })

    if (!location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      lastScrollYRef.current = 0
    }

    timerRef.current = window.setTimeout(() => {
      setTransition((cur) => (cur.id === nextId ? { ...cur, exiting: null } : cur))
    }, TRANSITION_MS)
  }, [location])

  // Snappy GPU-composited iOS scroll-reveal choreography
  useEffect(() => {
    const root = enterLayerRef.current
    if (!root || initialLoading) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (reduced || typeof IntersectionObserver === 'undefined') return

    const observed = new WeakSet()
    let revealTimers = []

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          )

        entering.forEach((entry, idx) => {
          const el = entry.target
          el.style.setProperty('--pf-reveal-delay', `${Math.min(idx * 24, 110)}ms`)
          el.setAttribute('data-reveal', 'visible')
          observer.unobserve(el)
        })
      },
      { threshold: 0.04, rootMargin: '0px 0px -16px 0px' },
    )

    function scan() {
      const nodes = root.querySelectorAll(REVEAL_SELECTOR)
      const vh = window.innerHeight || 900
      let initialIndex = 0

      nodes.forEach((el) => {
        if (observed.has(el)) return
        observed.add(el)
        const rect = el.getBoundingClientRect()
        if (rect.top < vh * 0.98 && rect.bottom > 0) {
          el.setAttribute('data-reveal', 'pending')
          const delay = Math.min(initialIndex * 22, 110)
          initialIndex += 1
          el.style.setProperty('--pf-reveal-delay', `${delay}ms`)
          const raf = window.requestAnimationFrame(() => {
            el.setAttribute('data-reveal', 'visible')
          })
          revealTimers.push(raf)
        } else {
          el.setAttribute('data-reveal', 'pending')
          observer.observe(el)
        }
      })
    }

    scan()

    const mo = new MutationObserver(() => scan())
    mo.observe(root, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      mo.disconnect()
      revealTimers.forEach((id) => window.cancelAnimationFrame(id))
      revealTimers = []
    }
  }, [location.pathname, transition.id, initialLoading])

  const routeMeta = getRouteMeta(location.pathname)
  const navShift = ((routeMeta.index - 3.5) / 3.5).toFixed(3)

  return (
    <div className="pf-app" style={{ '--pf-nav-shift': navShift }}>
      <Backdrop />
      <Navbar theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
      <div className={`pf-top-loader ${syncing ? 'is-active' : ''}`} aria-hidden="true">
        <span className="pf-top-loader__bar" />
      </div>
      {showSyncPill ? (
        <div className="pf-sync-pill" role="status" aria-live="polite">
          <IosSpinner size="xs" />
          <span>Updating…</span>
        </div>
      ) : null}
      <main className="pf-main">
        {error ? <p className="pf-banner">{error} — showing cached content.</p> : null}

        {initialLoading ? (
          <LoadingSkeleton variant={routeMeta.variant} />
        ) : (
          <div className={`pf-ios-viewport ${transition.exiting ? 'is-transitioning' : ''}`}>
            {transition.exiting && renderRoutes ? (
              <div
                key={`exit-${transition.exiting.id}`}
                className={`pf-ios-layer pf-ios-layer--exit pf-ios-exit--${transition.kind}`}
                aria-hidden="true"
              >
                <div
                  className="pf-ios-exit-offset"
                  style={{ transform: `translate3d(0, ${-transition.exiting.scrollY}px, 0)` }}
                >
                  <Suspense fallback={null}>{renderRoutes(transition.exiting.location)}</Suspense>
                </div>
              </div>
            ) : null}

            <div
              ref={enterLayerRef}
              key={`enter-${transition.id}-${location.pathname}`}
              className={`pf-ios-layer pf-ios-layer--enter pf-ios-enter--${transition.kind}`}
            >
              <Suspense fallback={<LoadingSkeleton variant={routeMeta.variant} />}>
                {renderRoutes ? renderRoutes(location) : children}
              </Suspense>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
