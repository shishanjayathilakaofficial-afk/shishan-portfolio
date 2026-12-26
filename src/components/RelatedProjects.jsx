import { Link } from 'react-router-dom'
import Icon from './Icon'
import ProjectKpis from './ProjectKpis'
import ProjectVisual from './ProjectVisual'
import { useContent } from '../context/ContentContext'
import { isExternalUrl } from '../lib/projectLinks'

export function RelatedProjectChips({ projects = [], label = 'Related projects', compact = false }) {
  const { siteIcons } = useContent()
  if (!projects.length) return null

  return (
    <div className={`pf-rel-chips ${compact ? 'pf-rel-chips--compact' : ''}`}>
      {label ? <span className="pf-rel-chips__label">{label}</span> : null}
      <div className="pf-rel-chips__list">
        {projects.map((project) => {
          const iconName =
            project.icon ||
            (project.kind === 'mini'
              ? siteIcons?.miniProjectDefault || 'cpu'
              : siteIcons?.projectDefault || 'factory')
          return (
            <span key={project.id} className="pf-rel-chip">
              <Link to={project.anchorPath} className="pf-rel-chip__link" title={`Inspect ${project.title} case study`}>
                <Icon name={iconName} className="ic pf-rel-chip__ic" />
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
          )
        })}
      </div>
    </div>
  )
}

export function RelatedProjectCards({ projects = [], emptyText = 'No related projects linked yet.' }) {
  const { siteIcons } = useContent()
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
        const iconName =
          project.icon ||
          (project.kind === 'mini'
            ? siteIcons?.miniProjectDefault || 'cpu'
            : siteIcons?.projectDefault || 'factory')
        return (
          <article key={project.id} className={`lg lg--card pf-project ${project.kind === 'mini' ? 'pf-project--mini' : ''}`}>
            <Link to={project.anchorPath} className="pf-project__media-link" aria-label={`Inspect ${project.title}`}>
              <ProjectVisual
                project={project}
                iconName={iconName}
                kind={project.kind}
                showKindBadge
                compact={project.kind === 'mini'}
              />
            </Link>
            <div className="pf-project__body">
              <div className="pf-project__copy">
                <h3>
                  <Link to={project.anchorPath} className="pf-project__title-link">
                    {project.title}
                  </Link>
                </h3>
                <p>{project.description}</p>
                <ProjectKpis project={project} variant="card" />
                <div className="pf-project__links">
                  <Link to={project.anchorPath} className="pf-inline-link">
                    Inspect case study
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
              <Link to={project.anchorPath} className="pf-project__go" aria-label={`Inspect ${project.title}`}>
                <Icon name="chevron-right" className="ic" />
              </Link>
            </div>
          </article>
        )
      })}
    </div>
  )
}
