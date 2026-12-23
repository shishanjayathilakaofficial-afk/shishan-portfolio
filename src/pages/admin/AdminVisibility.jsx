import { api } from '../../api/client'
import { useContent } from '../../context/ContentContext'

const sectionLabels = [
  ['hero', 'Hero'],
  ['stats', 'Stats'],
  ['projects', 'Corporate Projects'],
  ['miniProjects', 'Mini Projects'],
  ['experience', 'Experience'],
  ['skills', 'Skills & Learnings'],
  ['techAreas', 'Mastered Industry Ready Technologies'],
  ['about', 'About'],
  ['contact', 'Contact'],
]

export default function AdminVisibility({ busy, run }) {
  const { sections, projects, miniProjects, experience, skills, techAreas, stats, refresh } = useContent()

  function toggleSection(key) {
    const next = { ...sections, [key]: sections?.[key] === false }
    return run(() => api.saveSections(next), `${sectionLabels.find(([k]) => k === key)?.[1] || key} visibility updated`)
  }

  function toggleListItem(kind, item) {
    const enabled = item.enabled === false
    const payload = { ...item, enabled }
    const actions = {
      project: () => api.updateProject(item.id, payload),
      mini: () => api.updateMiniProject(item.id, payload),
      experience: () => api.updateExperience(item.id, payload),
      skill: () => api.updateSkill(item.id, payload),
      techArea: () => api.updateTechArea(item.id, payload),
      techItem: async () => {
        const area = techAreas.find((a) => (a.items || []).some((i) => i.id === item.id))
        if (!area) throw new Error('Parent area not found')
        const items = (area.items || []).map((i) => (i.id === item.id ? { ...i, enabled } : i))
        await api.updateTechArea(area.id, { ...area, items })
      },
      stat: async () => {
        const nextStats = (stats || []).map((s) => (s.id === item.id ? { ...s, enabled } : s))
        await api.saveStats(nextStats)
      },
    }
    return run(actions[kind], `${item.title || item.name || item.role || item.label} ${enabled ? 'enabled' : 'disabled'}`)
  }

  function Row({ label, on, onToggle, disabled }) {
    return (
      <label className={`adm-toggle-row ${disabled ? 'is-disabled' : ''}`}>
        <span>{label}</span>
        <button type="button" className={`adm-switch ${on ? 'is-on' : ''}`} onClick={onToggle} disabled={busy || disabled}>
          <span />
        </button>
      </label>
    )
  }

  return (
    <div className="adm-stack">
      <h2>Visibility controls</h2>
      <p className="adm-hint">Disable whole sections, project cards, skill cards, or technology items without deleting them.</p>

      <h3>Sections</h3>
      <div className="adm-toggle-list">
        {sectionLabels.map(([key, label]) => (
          <Row key={key} label={label} on={sections?.[key] !== false} onToggle={() => toggleSection(key)} />
        ))}
      </div>

      <h3>Corporate projects</h3>
      <div className="adm-toggle-list">
        {(projects || []).map((item) => (
          <Row
            key={item.id}
            label={item.title}
            on={item.enabled !== false}
            onToggle={() => toggleListItem('project', item)}
          />
        ))}
      </div>

      <h3>Mini projects</h3>
      <div className="adm-toggle-list">
        {(miniProjects || []).map((item) => (
          <Row
            key={item.id}
            label={item.title}
            on={item.enabled !== false}
            onToggle={() => toggleListItem('mini', item)}
          />
        ))}
      </div>

      <h3>Experience cards</h3>
      <div className="adm-toggle-list">
        {(experience || []).map((item) => (
          <Row
            key={item.id}
            label={`${item.role} · ${item.company}`}
            on={item.enabled !== false}
            onToggle={() => toggleListItem('experience', item)}
          />
        ))}
      </div>

      <h3>Skill cards</h3>
      <div className="adm-toggle-list">
        {(skills || []).map((item) => (
          <Row key={item.id} label={item.name} on={item.enabled !== false} onToggle={() => toggleListItem('skill', item)} />
        ))}
      </div>

      <h3>Technology area cards</h3>
      <div className="adm-toggle-list">
        {(techAreas || []).map((area) => (
          <div key={area.id} className="adm-toggle-group">
            <Row
              label={area.title}
              on={area.enabled !== false}
              onToggle={() => toggleListItem('techArea', area)}
            />
            {(area.items || []).map((item) => (
              <Row
                key={item.id}
                label={`— ${item.name}`}
                on={item.enabled !== false}
                disabled={area.enabled === false}
                onToggle={() => toggleListItem('techItem', item)}
              />
            ))}
          </div>
        ))}
      </div>

      <button type="button" className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost" onClick={() => refresh()}>
        Refresh content
      </button>
    </div>
  )
}
