import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api, getToken, setToken } from '../../api/client'
import Backdrop from '../../components/Backdrop'
import Icon from '../../components/Icon'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('Admin')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (getToken()) return <Navigate to="/admin" replace />

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await api.login(username.trim(), password)
      setToken(data.token)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pf-app adm-app">
      <Backdrop />
      <main className="adm-login">
        <form className="lg lg--sheet adm-login__card" onSubmit={onSubmit}>
          <div className="adm-login__head">
            <span className="pf-brand__dot" />
            <div>
              <p className="pf-kicker">Admin</p>
              <h1>Sign in</h1>
              <p>Manage projects, experience, and site content.</p>
            </div>
          </div>

          <label className="adm-field">
            <span>Username</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
          </label>

          <label className="adm-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {error ? <p className="adm-error">{error}</p> : null}

          <button type="submit" className="lg lg--capsule lg--interactive lg-btn pf-btn-primary adm-login__submit" disabled={loading}>
            <Icon name="lock" className="ic" />
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <Link to="/" className="pf-text-link adm-back">
            <Icon name="chevron-left" className="ic" />
            Back to site
          </Link>
        </form>
      </main>
    </div>
  )
}
