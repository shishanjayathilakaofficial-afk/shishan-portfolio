import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, clearToken, getToken } from '../../api/client'

export default function RequireAuth({ children }) {
  const [state, setState] = useState(getToken() ? 'checking' : 'guest')

  useEffect(() => {
    if (!getToken()) {
      setState('guest')
      return undefined
    }

    let alive = true
    api
      .me()
      .then(() => {
        if (alive) setState('ok')
      })
      .catch(() => {
        clearToken()
        if (alive) setState('guest')
      })

    return () => {
      alive = false
    }
  }, [])

  if (state === 'checking') {
    return (
      <div className="pf-app adm-app">
        <p className="pf-banner">Checking session…</p>
      </div>
    )
  }

  if (state === 'guest') return <Navigate to="/admin/login" replace />
  return children
}
