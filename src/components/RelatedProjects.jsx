import { Link } from 'react-router-dom'
import Icon from './Icon'
import { isExternalUrl } from '../lib/projectLinks'

export function RelatedProjectChips({ projects = [], label = 'Related projects', compact = false }) {
  if (!projects.length) return null

  return (
    <div className={`pf-rel-chips ${compact ? 'pf-rel-chips--compact' : ''}`}>
      {label ? <span className="pf-rel-chips__label">{label}</span> : null}
      <div className="pf-rel-chips__list">
        {projects.map((project) => (
          <span key={project.id} className="pf-rel-chip">
            <Link to={project.anchorPath} className="pf-rel-chip__link" title={`View ${project.title} in ${project.kindLabel} Projects`}>
              <span className={`pf-rel-chip__kind pf-rel-chip__kind--${project.kind}`}>{project.kindLabel}</span>
              <span>{project.title}</span>
              <Icon name="chevron-right" className="ic" />
            </Link>
            {isExternalUrl(project.link) ? (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="pf-rel-chip__ext"
                aria-label={`Open ${project.title} external link`}
                title={`Open ${project.title}`}
              >
                <Icon name="share" className="ic" />
              </a>
            ) : null}
          </span>
        ))}
      </div>
    </div>
  )
}

export function RelatedProjectCards({ projects = [], emptyText = 'No related projects linked yet.' }) {
  if (!projects.length) {
    return (
      <div className="lg lg--card pf-detail-empty">
        <p>{emptyText}</p>
        <div className="pf-detail-empty__links">
          <Link to="/corporate" className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost">
            Browse Corporate Projects
            <Icon name="chevron-right" className="ic" />
          </Link>
          <Link to="/mini-projects" className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost">
            Browse Mini Projects
            <Icon name="chevron-right" className="ic" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="pf-project-grid">
      {projects.map((project) => {
        const hasExt = isExternalUrl(project.link)
        return (
          <article key={project.id} className={`lg lg--card pf-project ${project.kind === 'mini' ? 'pf-project--mini' : ''}`}>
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
              <span className="pf-project__chip">{project.category || project.kindLabel}</span>
              <span className={`pf-project__kind pf-project__kind--${project.kind}`}>{project.kindLabel}</span>
            </div>
            <div className="pf-project__body">
              <div className="pf-project__copy">
                <h3>
                  <Link to={project.anchorPath} className="pf-project__title-link">
                    {project.title}
                  </Link>
                </h3>
                <p>{project.description}</p>
                <div className="pf-project__links">
                  <Link to={project.anchorPath} className="pf-inline-link">
                    View in {project.kind === 'mini' ? 'Mini Projects' : 'Corporate Projects'}
                    <Icon name="chevron-right" className="ic" />
                  </Link>
                  {hasExt ? (
                    <a href={project.link} target="_blank" rel="noreferrer" className="pf-inline-link pf-inline-link--ext">
                      Open project link
                      <Icon name="share" className="ic" />
                    </a>
                  ) : null}
                </div>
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
                <Link to={project.anchorPath} className="pf-project__go" aria-label={`View ${project.title}`}>
                  <Icon name="chevron-right" className="ic" />
                </Link>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
