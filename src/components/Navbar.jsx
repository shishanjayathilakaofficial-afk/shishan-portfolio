import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'
import { navForSections } from '../lib/nav'

export default function Navbar({ theme, onToggleTheme }) {
  const { profile, sections } = useContent()
  const [open, setOpen] = useState(false)
  const links = navForSections(sections)

  return (
    <header className="pf-nav-wrap">
      <nav className="lg lg--capsule pf-nav" aria-label="Primary">
        <Link to="/" className="pf-brand" onClick={() => setOpen(false)}>
          <span className="pf-brand__dot" />
          <span className="pf-brand__name">{profile.name}</span>
        </Link>

        <div className={`pf-nav__links ${open ? 'is-open' : ''}`}>
          {links.map((link) => (
            <NavLink
              key={link.id}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) => `pf-nav__link ${isActive ? 'is-active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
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
          <Link to="/admin" className="lg-toolbar__btn" aria-label="Admin" title="Admin">
            <Icon name="lock" />
          </Link>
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
