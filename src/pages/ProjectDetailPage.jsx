import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import ProjectKpis from '../components/ProjectKpis'
import ProjectMediaGallery from '../components/ProjectMediaGallery'
import ProjectVisual from '../components/ProjectVisual'
import { useContent } from '../context/ContentContext'
import {
  getAllEnabledProjects,
  getSkillsForProject,
  getTechAreasForProject,
  isExternalUrl,
} from '../lib/projectLinks'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const { projects, miniProjects, skills, techAreas, siteIcons } = useContent()

  const all = getAllEnabledProjects(projects, miniProjects)
  const project = all.find((p) => p.id === id)

  if (!project) {
    return (
      <div className="pf-page-head">
        <Link to="/corporate" className="pf-back-link">
          <Icon name="chevron-left" className="ic" />
          Back to Projects
        </Link>
        <h1 className="pf-section-title">Project not found</h1>
      </div>
    )
  }

  const isMini = project.kind === 'mini'
  const backPath = isMini ? '/mini-projects' : '/corporate'
  const backLabel = isMini ? 'Back to Mini Projects' : 'Back to Corporate Projects'
  const iconName =
    project.icon ||
    (isMini ? siteIcons?.miniProjectDefault || 'cpu' : siteIcons?.projectDefault || 'factory')
  const hasExt = isExternalUrl(project.link)
  const isNda = !isMini && project.ndaProtected !== false
  const relatedSkills = getSkillsForProject(project.id, skills, projects, miniProjects)
  const relatedAreas = getTechAreasForProject(project.id, techAreas, projects, miniProjects)
  const architecture = Array.isArray(project.architecture) ? project.architecture.filter(Boolean) : []
  const metrics = Array.isArray(project.metrics) ? project.metrics.filter(Boolean) : []

  return (
    <>
      <div className="pf-page-head">
        <Link to={backPath} className="pf-back-link">
          <Icon name="chevron-left" className="ic" />
          {backLabel}
        </Link>
        <p className="pf-kicker">{isMini ? 'Engineering build' : 'Industrial delivery case study'}</p>
        <h1 className="pf-section-title">{project.title}</h1>
      </div>

      <article className="lg lg--card pf-case-hero">
        <ProjectVisual project={project} iconName={iconName} kind={project.kind} showKindBadge />

        <div className="pf-case-hero__content">
          {isNda ? (
            <div className="pf-nda-banner">
              <Icon name="shield" className="ic" />
              <span>
                <strong>Industrial NDA-Safe Brief:</strong> Proprietary factory media and customer identifiers are
                redacted; architecture, protocols, and engineering ownership reflect production delivery.
              </span>
            </div>
          ) : null}

          <p className="pf-detail-hero__summary">{project.description}</p>

          <ProjectMediaGallery project={project} />

          <div className="pf-case-kpis">
            <span className="pf-rel-chips__label">
              Productivity · Quality · Cost Impact (click any number to view rationalization)
            </span>
            <ProjectKpis project={project} variant="detail" />
          </div>

          {metrics.length ? (
            <div className="pf-case-metrics">
              {metrics.map((metric, idx) => (
                <div key={idx} className="pf-case-metric">
                  <Icon name="check" className="ic" />
                  <span>{metric}</span>
                </div>
              ))}
            </div>
          ) : null}

          {architecture.length ? (
            <div className="pf-case-arch">
              <span className="pf-rel-chips__label">System architecture pipeline</span>
              <div className="pf-case-arch__flow">
                {architecture.map((node, idx) => (
                  <span key={`${node}-${idx}`} className="pf-case-arch__step">
                    <span className="pf-case-arch__node">{node}</span>
                    {idx < architecture.length - 1 ? <span className="pf-case-arch__arrow">→</span> : null}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {(project.challenge || project.solution || project.impact) ? (
            <div className="pf-case-grid">
              {project.challenge ? (
                <div className="pf-case-block">
                  <h3>Engineering Challenge</h3>
                  <p>{project.challenge}</p>
                </div>
              ) : null}
              {project.solution ? (
                <div className="pf-case-block">
                  <h3>Architecture & Implementation</h3>
                  <p>{project.solution}</p>
                </div>
              ) : null}
              {project.impact ? (
                <div className="pf-case-block">
                  <h3>Operational Impact</h3>
                  <p>{project.impact}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="pf-case-actions">
            {hasExt ? (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
              >
                Open Repository / Live Demo
                <Icon name="share" className="ic" />
              </a>
            ) : null}
            <Link to="/contact" className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost">
              Discuss Architecture in Interview
              <Icon name="send" className="ic" />
            </Link>
          </div>
        </div>
      </article>

      {(relatedSkills.length || relatedAreas.length) ? (
        <section className="lg lg--card pf-detail-hero">
          <p className="pf-kicker">Stack & Disciplines</p>
          <h2>Skills & Technologies Applied</h2>
          <div className="pf-rel-chips__list">
            {relatedSkills.map((skill) => (
              <Link
                key={skill.id}
                to={`/skills/${encodeURIComponent(skill.id)}`}
                className="pf-rel-chip__link pf-rel-chip--pill"
              >
                <Icon name={skill.icon || 'zap'} className="ic pf-rel-chip__ic" />
                <span>{skill.name}</span>
                <Icon name="chevron-right" className="ic" />
              </Link>
            ))}
            {relatedAreas.map((area) => (
              <Link
                key={area.id}
                to={`/technologies/${encodeURIComponent(area.id)}`}
                className="pf-rel-chip__link pf-rel-chip--pill"
              >
                <Icon name={area.icon || 'grid'} className="ic pf-rel-chip__ic" />
                <span>{area.title}</span>
                <Icon name="chevron-right" className="ic" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}
