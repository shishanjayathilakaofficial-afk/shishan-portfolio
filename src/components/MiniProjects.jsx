import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'
import { getSkillsForProject, getTechAreasForProject, isExternalUrl } from '../lib/projectLinks'

export default function MiniProjects({ mode = 'page', limit }) {
  const { projects, miniProjects, skills, techAreas } = useContent()
  const { hash } = useLocation()
  const [highlightedId, setHighlightedId] = useState('')

  const list = [...(miniProjects || [])]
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
    <section className="pf-projects pf-mini-projects" id="mini-projects">
      <div className="pf-section-head">
        <div>
          <p className="pf-kicker">Hands-on builds</p>
          <h2 className="pf-section-title">Mini Projects</h2>
        </div>
        {mode === 'home' ? (
          <Link to="/mini-projects" className="pf-text-link">
            View all
            <Icon name="chevron-right" className="ic" />
          </Link>
        ) : null}
      </div>

      <div className="pf-project-grid">
        {items.map((project) => {
          const hasExt = isExternalUrl(project.link)
          const relatedSkills =
            mode === 'page' ? getSkillsForProject(project.id, skills, projects, miniProjects) : []
          const relatedAreas =
            mode === 'page' ? getTechAreasForProject(project.id, techAreas, projects, miniProjects) : []

          return (
            <article
              key={project.id}
              id={`project-${project.id}`}
              className={`lg lg--card pf-project pf-project--mini ${highlightedId === project.id ? 'is-highlighted' : ''}`}
            >
              <div
                className="pf-project__media"
                style={
                  project.imageUrl
                    ? {
                        backgroundImage: `url(${project.imageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : undefined
                }
                aria-hidden="true"
              >
                <span className="pf-project__chip">{project.category}</span>
              </div>
              <div className="pf-project__body">
                <div className="pf-project__copy">
                  <h3>
                    {hasExt ? (
                      <a href={project.link} target="_blank" rel="noreferrer" className="pf-project__title-link">
                        {project.title}
                      </a>
                    ) : (
                      <Link
                        to={`/mini-projects#project-${encodeURIComponent(project.id)}`}
                        className="pf-project__title-link"
                      >
                        {project.title}
                      </Link>
                    )}
                  </h3>
                  <p>{project.description}</p>
                  {hasExt ? (
                    <a href={project.link} target="_blank" rel="noreferrer" className="pf-inline-link pf-inline-link--ext">
                      Open project
                      <Icon name="share" className="ic" />
                    </a>
                  ) : null}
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
                {hasExt ? (
                  <a
                    href={project.link}
                    className="pf-project__go"
                    aria-label={`Open ${project.title}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="share" className="ic" />
                  </a>
                ) : (
                  <Link
                    to={`/mini-projects#project-${encodeURIComponent(project.id)}`}
                    className="pf-project__go"
                    aria-label={`View ${project.title}`}
                  >
                    <Icon name="chevron-right" className="ic" />
                  </Link>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
