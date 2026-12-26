import { useContent } from '../../context/ContentContext'

export default function ProjectPicker({ label = 'Linked projects', value = [], onChange }) {
  const { projects, miniProjects } = useContent()
  const selected = new Set(Array.isArray(value) ? value : [])

  const all = [
    ...(projects || []).map((p) => ({ ...p, kind: 'corporate', kindLabel: 'Corporate' })),
    ...(miniProjects || []).map((p) => ({ ...p, kind: 'mini', kindLabel: 'Mini' })),
  ]

  function toggle(id) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onChange([...next])
  }

  return (
    <div className="adm-field">
      <span>{label}</span>
      <p className="adm-hint adm-hint--tight">
        Select related projects to link here. Leave all unchecked to auto-match projects by name/category.
      </p>
      {all.length ? (
        <div className="adm-picker">
          {all.map((project) => {
            const checked = selected.has(project.id)
            return (
              <label key={project.id} className={`adm-picker__item ${checked ? 'is-checked' : ''}`}>
                <input type="checkbox" checked={checked} onChange={() => toggle(project.id)} />
                <span className="adm-picker__title">
                  {project.title}
                  {project.enabled === false ? ' (Hidden)' : ''}
                </span>
                <span className={`adm-picker__kind adm-picker__kind--${project.kind}`}>{project.kindLabel}</span>
              </label>
            )
          })}
        </div>
      ) : (
        <p className="adm-hint">Add corporate or mini projects first.</p>
      )}
    </div>
  )
}
