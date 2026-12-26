import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import { useContent } from '../../context/ContentContext'
import { defaultSiteIcons } from '../../lib/icons'
import IconPicker from './IconPicker'

const fields = [
  ['projectDefault', 'Default corporate project icon', 'factory'],
  ['miniProjectDefault', 'Default mini project icon', 'cpu'],
  ['heroBadge', 'Hero portrait badge icon', 'cpu'],
  ['heroWork', 'Hero "View My Work" button icon', 'chevron-right'],
  ['heroCv', 'Hero "Download CV" button icon', 'download'],
  ['experiencePanel', 'Experience panel header icon', 'factory'],
  ['experienceSkill', 'Experience skills strip icon', 'zap'],
  ['contactSend', 'Contact "Get in touch" button icon', 'send'],
]

export default function AdminIcons({ busy, run }) {
  const { siteIcons } = useContent()
  const [form, setForm] = useState({ ...defaultSiteIcons, ...(siteIcons || {}) })

  useEffect(() => {
    setForm({ ...defaultSiteIcons, ...(siteIcons || {}) })
  }, [siteIcons])

  return (
    <div className="adm-stack">
      <h2>Site & Default Icons</h2>
      <p className="adm-hint">
        Customize site-wide UI icons and default project icons. Pick any built-in vector icon or upload your own PNG/SVG
        icon. Individual projects, skills, stats, and technologies can also set their own icons in their respective tabs.
      </p>

      <div className="adm-grid">
        {fields.map(([key, label, fallback]) => (
          <IconPicker
            key={key}
            label={label}
            value={form[key] || ''}
            fallback={fallback}
            onChange={(val) => setForm((p) => ({ ...p, [key]: val }))}
          />
        ))}
      </div>

      <div className="adm-actions">
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
          disabled={busy}
          onClick={() => run(() => api.saveSiteIcons(form), 'Site icons saved')}
        >
          Save site icons
        </button>
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
          disabled={busy}
          onClick={() => setForm({ ...defaultSiteIcons })}
        >
          Reset defaults
        </button>
      </div>
    </div>
  )
}
