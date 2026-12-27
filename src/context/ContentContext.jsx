import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api/client'
import { defaultContent } from '../data/fallback'

const CACHE_KEY = 'pf-content-cache-v2'
const ContentContext = createContext(null)

function readCachedContent() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.data && parsed.data.profile) {
      return parsed.data
    }
  } catch {
    // ignore storage errors
  }
  return null
}

function writeCachedContent(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }))
  } catch {
    // ignore quota / privacy-mode errors
  }
}

export function ContentProvider({ children }) {
  const initialCacheRef = useRef(undefined)
  if (initialCacheRef.current === undefined) {
    initialCacheRef.current = readCachedContent()
  }

  const hasWarmCache = Boolean(initialCacheRef.current)
  const [content, setContent] = useState(() => initialCacheRef.current || defaultContent)
  const [initialLoading, setInitialLoading] = useState(!hasWarmCache)
  const [syncing, setSyncing] = useState(true)
  const [error, setError] = useState('')
  const hasRealDataRef = useRef(hasWarmCache)

  const refresh = useCallback(async ({ fresh = false } = {}) => {
    setSyncing(true)
    setError('')
    try {
      const data = await api.getContent({ fresh })
      hasRealDataRef.current = true
      setContent(data)
      writeCachedContent(data)
    } catch (err) {
      setError(err.message || 'Failed to load content')
      if (!hasRealDataRef.current) {
        setContent(defaultContent)
      }
    } finally {
      setInitialLoading(false)
      setSyncing(false)
    }
  }, [])

  useEffect(() => {
    refresh({ fresh: false })
  }, [refresh])

  const value = useMemo(
    () => ({
      content,
      setContent,
      loading: syncing,
      initialLoading,
      syncing,
      error,
      refresh,
      profile: content.profile,
      projects: content.projects || [],
      miniProjects: content.miniProjects || [],
      experience: content.experience || [],
      skills: content.skills || [],
      stats: content.stats || [],
      techAreas: content.techAreas || [],
      sections: content.sections || {},
      homepage: content.homepage || {},
      siteIcons: content.siteIcons || {},
      cvConfig: content.cvConfig || {},
      navLinks: content.navLinks || [],
    }),
    [content, initialLoading, syncing, error, refresh],
  )

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  const ctx = useContext(ContentContext)
  if (!ctx) throw new Error('useContent must be used within ContentProvider')
  return ctx
}
