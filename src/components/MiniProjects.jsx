import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function MiniProjects({ mode = 'page', limit }) {
  const { miniProjects } = useContent()
  const list = [...(miniProjects || [])]
    .filter((p) => p.enabled !== false)
    .filter((p) => (mode === 'home' ? p.featured !== false : true))
    .sort((a, b) => (a.order || 0) - (b.order || 0))
  const items = typeof limit === 'number' ? list.slice(0, limit) : list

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
        {items.map((project) => (
          <article key={project.id} className="lg lg--card pf-project pf-project--mini">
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
              <div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </div>
              <a
                href={project.link || `#${project.id}`}
                className="pf-project__go"
                aria-label={`Open ${project.title}`}
                target={project.link ? '_blank' : undefined}
                rel={project.link ? 'noreferrer' : undefined}
              >
                <Icon name="chevron-right" className="ic" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
