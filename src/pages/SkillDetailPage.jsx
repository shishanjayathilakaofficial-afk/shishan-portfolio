import { Link, Navigate, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { RelatedProjectCards } from '../components/RelatedProjects'
import SiteShell from '../components/SiteShell'
import { useContent } from '../context/ContentContext'
import { getProjectsForSkill, getProjectsForTechArea } from '../lib/projectLinks'
import { sectionOn } from '../lib/visibility'

export default function SkillDetailPage() {
  const { id } = useParams()
  const { skills, projects, miniProjects, techAreas, sections } = useContent()

  if (!sectionOn(sections, 'skills')) return <Navigate to="/" replace />

  const skill = (skills || []).find((s) => s.id === id && s.enabled !== false)
  if (!skill) {
    return (
      <SiteShell>
        <div className="pf-page-head">
          <Link to="/skills" className="pf-back-link">
            <Icon name="chevron-left" className="ic" />
            Back to Skills
          </Link>
          <h1 className="pf-section-title">Skill not found</h1>
        </div>
      </SiteShell>
    )
  }

  const relatedProjects = getProjectsForSkill(skill, projects, miniProjects)
  const relatedIds = new Set(relatedProjects.map((p) => p.id))

  const relatedAreas = (techAreas || [])
    .filter((a) => a.enabled !== false)
    .filter((area) => {
      if (!relatedIds.size) return false
      return getProjectsForTechArea(area, projects, miniProjects).some((p) => relatedIds.has(p.id))
    })

  return (
    <SiteShell>
      <div className="pf-page-head">
        <Link to="/skills" className="pf-back-link">
          <Icon name="chevron-left" className="ic" />
          Back to Skills
        </Link>
        <p className="pf-kicker">Skill deep dive</p>
        <h1 className="pf-section-title">{skill.name}</h1>
      </div>

      <article className="lg lg--card pf-detail-hero">
        <div className="pf-skill-card__top">
          <div className="pf-skill-card__logo pf-skill-card__logo--lg" aria-hidden="true">
            {skill.logoUrl ? <img src={skill.logoUrl} alt="" /> : <Icon name={skill.icon || 'zap'} className="ic" />}
          </div>
          <div>
            <h2>{skill.name}</h2>
            {skill.level ? <span className="pf-skill-card__level">{skill.level}</span> : null}
          </div>
        </div>
        {skill.summary ? <p className="pf-detail-hero__summary">{skill.summary}</p> : null}
        {skill.details ? <p className="pf-detail-hero__details">{skill.details}</p> : null}

        {relatedAreas.length ? (
          <div className="pf-detail-tags">
            <span className="pf-rel-chips__label">Related technology areas</span>
            <div className="pf-rel-chips__list">
              {relatedAreas.map((area) => (
                <Link key={area.id} to={`/technologies/${encodeURIComponent(area.id)}`} className="pf-rel-chip__link pf-rel-chip--pill">
                  <span>{area.title}</span>
                  <Icon name="chevron-right" className="ic" />
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </article>

      <section className="pf-detail-section">
        <div className="pf-section-head">
          <div>
            <p className="pf-kicker">Applied work</p>
            <h2 className="pf-section-title">
              Projects using {skill.name} ({relatedProjects.length})
            </h2>
          </div>
          <Link to="/corporate" className="pf-text-link">
            All Corporate Projects
            <Icon name="chevron-right" className="ic" />
          </Link>
        </div>

        <RelatedProjectCards
          projects={relatedProjects}
          emptyText={`No projects are linked to ${skill.name} yet. Link projects from Admin → Skills.`}
        />
      </section>
    </SiteShell>
  )
}
