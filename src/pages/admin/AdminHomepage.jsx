import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import { useContent } from '../../context/ContentContext'
import { defaultHomepage } from '../../lib/nav'

const toggles = [
  ['hero', 'Hero'],
  ['stats', 'Stats'],
  ['projects', 'Corporate projects (top featured)'],
  ['miniProjects', 'Mini projects (top featured)'],
  ['experience', 'Experience preview'],
  ['skills', 'Skills preview'],
  ['techAreas', 'Technologies preview'],
  ['about', 'About'],
  ['contact', 'Contact'],
]

const limits = [
  ['projectsLimit', 'Corporate projects count on Home'],
  ['miniProjectsLimit', 'Mini projects count on Home'],
  ['experienceLimit', 'Experience cards on Home'],
  ['skillsLimit', 'Skills cards on Home'],
  ['techAreasLimit', 'Technology areas on Home'],
]

export default function AdminHomepage({ busy, run }) {
  const { homepage, projects, miniProjects } = useContent()
  const [form, setForm] = useState({ ...defaultHomepage, ...(homepage || {}) })

  useEffect(() => {
    setForm({ ...defaultHomepage, ...(homepage || {}) })
  }, [homepage])

  function toggleFeatured(kind, item) {
    const featured = item.featured === false
    const payload = { ...item, featured }
    if (kind === 'project') {
      return run(() => api.updateProject(item.id, payload), `${item.title} ${featured ? 'shown' : 'hidden'} on Home`)
    }
    return run(() => api.updateMiniProject(item.id, payload), `${item.title} ${featured ? 'shown' : 'hidden'} on Home`)
  }

  return (
    <div className="adm-stack">
      <h2>Home page content</h2>
      <p className="adm-hint">
        Choose which blocks appear on Home. Corporate/Mini Home lists only show items marked Featured, up to the limit.
      </p>

      <h3>Blocks on Home</h3>
      <div className="adm-toggle-list">
        {toggles.map(([key, label]) => (
          <label key={key} className="adm-toggle-row">
            <span>{label}</span>
            <button
              type="button"
              className={`adm-switch ${form[key] !== false ? 'is-on' : ''}`}
              disabled={busy}
              onClick={() => setForm((p) => ({ ...p, [key]: p[key] === false }))}
            >
              <span />
            </button>
          </label>
        ))}
      </div>

      <h3>Home limits</h3>
      <div className="adm-grid">
        {limits.map(([key, label]) => (
          <label key={key} className="adm-field">
            <span>{label}</span>
            <input
              type="number"
              min="1"
              max="12"
              value={form[key] ?? 3}
              onChange={(e) => setForm((p) => ({ ...p, [key]: Number(e.target.value) }))}
            />
          </label>
        ))}
      </div>

      <button
        type="button"
        className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
        disabled={busy}
        onClick={() => run(() => api.saveHomepage(form), 'Home page settings saved')}
      >
        Save Home settings
      </button>

      <h3>Featured corporate projects (Home)</h3>
      <div className="adm-toggle-list">
        {(projects || []).map((item) => (
          <label key={item.id} className="adm-toggle-row">
            <span>
              {item.title} {item.enabled === false ? '(disabled)' : ''}
            </span>
            <button
              type="button"
              className={`adm-switch ${item.featured !== false ? 'is-on' : ''}`}
              disabled={busy || item.enabled === false}
              onClick={() => toggleFeatured('project', item)}
            >
              <span />
            </button>
          </label>
        ))}
      </div>

      <h3>Featured mini projects (Home)</h3>
      <div className="adm-toggle-list">
        {(miniProjects || []).map((item) => (
          <label key={item.id} className="adm-toggle-row">
            <span>
              {item.title} {item.enabled === false ? '(disabled)' : ''}
            </span>
            <button
              type="button"
              className={`adm-switch ${item.featured !== false ? 'is-on' : ''}`}
              disabled={busy || item.enabled === false}
              onClick={() => toggleFeatured('mini', item)}
            >
              <span />
            </button>
          </label>
        ))}
      </div>
    </div>
  )
}
