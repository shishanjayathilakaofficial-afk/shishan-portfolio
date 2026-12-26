import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import ProjectKpis from './ProjectKpis'
import ProjectVisual from './ProjectVisual'
import { useContent } from '../context/ContentContext'
import { getSkillsForProject, getTechAreasForProject, isExternalUrl } from '../lib/projectLinks'

export default function Projects({ mode = 'page', limit }) {
  const { projects, miniProjects, skills, techAreas, siteIcons } = useContent()
  const { hash } = useLocation()
  const [highlightedId, setHighlightedId] = useState('')

  const list = [...(projects || [])]
    .filter((p) => p.enabled !== false)
    .filter((p) => (mode === 'home' ? p.featured !== false : true))
    .sort((a, b) => (a.order || 0) - (b.order || 0))
  const items = typeof limit === 'number' ? list.slice(0, limit) : list

  useEffect(() => {
    if (mode !== 'page' || !hash.startsWith('#project-')) return
    const targetId = decodeURIComponent(hash.slice('#project-'.length))
    const el = document.getElementById(`project-${targetId}`)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const start = window.setTimeout(() => setHighlightedId(targetId), 0)
    const clear = window.setTimeout(() => setHighlightedId(''), 2600)
    return () => {
      window.clearTimeout(start)
      window.clearTimeout(clear)
    }
  }, [hash, mode, items.length])

  if (!items.length) return null

  return (
    <section className="pf-projects" id="projects">
      <div className="pf-section-head">
        <div>
          <p className="pf-kicker">Industry delivery</p>
          <h2 className="pf-section-title">Corporate Projects</h2>
        </div>
        {mode === 'home' ? (
          <Link to="/corporate" className="pf-text-link">
            View all
            <Icon name="chevron-right" className="ic" />
          </Link>
        ) : null}
      </div>

      <div className="pf-project-grid">
        {items.map((project) => {
          const hasExt = isExternalUrl(project.link)
          const detailPath = `/projects/${encodeURIComponent(project.id)}`
          const iconName = project.icon || siteIcons?.projectDefault || 'factory'
          const relatedSkills =
            mode === 'page' ? getSkillsForProject(project.id, skills, projects, miniProjects) : []
          const skillNames = new Set(relatedSkills.map((s) => String(s.name || '').trim().toLowerCase()))
          const relatedAreas =
            mode === 'page'
              ? getTechAreasForProject(project.id, techAreas, projects, miniProjects).filter(
                  (a) => !skillNames.has(String(a.title || '').trim().toLowerCase()),
                )
              : []
          const metrics = Array.isArray(project.metrics) ? project.metrics.filter(Boolean).slice(0, 2) : []

          return (
            <article
              key={project.id}
              id={`project-${project.id}`}
              className={`lg lg--card pf-project ${highlightedId === project.id ? 'is-highlighted' : ''}`}
            >
              <Link to={detailPath} className="pf-project__media-link" aria-label={`Inspect ${project.title} case study`}>
                <ProjectVisual project={project} iconName={iconName} kind="corporate" />
              </Link>
              <div className="pf-project__body">
                <div className="pf-project__copy">
                  <h3>
                    <Link to={detailPath} className="pf-project__title-link">
                      {project.title}
                    </Link>
                  </h3>
                  <p>{project.description}</p>
                  <ProjectKpis project={project} variant="card" />
                  {metrics.length ? (
                    <div className="pf-project__metrics">
                      {metrics.map((m, i) => (
                        <span key={i} className="pf-project__metric">
                          {m}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="pf-project__links">
                    <Link to={detailPath} className="pf-inline-link">
                      Case study
                      <Icon name="chevron-right" className="ic" />
                    </Link>
                    {hasExt ? (
                      <a href={project.link} target="_blank" rel="noreferrer" className="pf-inline-link pf-inline-link--ext">
                        External link
                        <Icon name="share" className="ic" />
                      </a>
                    ) : null}
                  </div>
                  {mode === 'page' && (relatedSkills.length || relatedAreas.length) ? (
                    <div className="pf-project__tags">
                      {relatedSkills.map((skill) => (
                        <Link
                          key={skill.id}
                          to={`/skills/${encodeURIComponent(skill.id)}`}
                          className="pf-project__tag"
                          title={`Explore ${skill.name}`}
                        >
                          {skill.name}
                        </Link>
                      ))}
                      {relatedAreas.map((area) => (
                        <Link
                          key={area.id}
                          to={`/technologies/${encodeURIComponent(area.id)}`}
                          className="pf-project__tag pf-project__tag--tech"
                          title={`Explore ${area.title}`}
                        >
                          {area.title}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
                <Link to={detailPath} className="pf-project__go" aria-label={`Inspect ${project.title}`}>
                  <Icon name="chevron-right" className="ic" />
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
