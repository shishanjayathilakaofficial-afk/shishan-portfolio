import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { defaultContent } from '../data/fallback'

const ContentContext = createContext(null)

export function ContentProvider({ children }) {
  const [content, setContent] = useState(defaultContent)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.getContent()
      setContent(data)
    } catch (err) {
      setError(err.message || 'Failed to load content')
      setContent(defaultContent)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo(
    () => ({
      content,
      setContent,
      loading,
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
    [content, loading, error, refresh],
  )

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  const ctx = useContext(ContentContext)
  if (!ctx) throw new Error('useContent must be used within ContentProvider')
  return ctx
}
