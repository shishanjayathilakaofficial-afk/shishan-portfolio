import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function Skills({ mode = 'page', limit }) {
  const { skills } = useContent()
  const list = [...(skills || [])]
    .filter((s) => s.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
  const items = typeof limit === 'number' ? list.slice(0, limit) : list

  if (!items.length) return null

  return (
    <section className="pf-skills" id="skills">
      <div className="pf-section-head">
        <div>
          <p className="pf-kicker">Skills & learnings</p>
          <h2 className="pf-section-title">What I know — and how I use it</h2>
        </div>
        {mode === 'home' ? (
          <Link to="/skills" className="pf-text-link">
            View all
            <Icon name="chevron-right" className="ic" />
          </Link>
        ) : null}
      </div>

      <div className="pf-skills__grid">
        {items.map((skill) => (
          <article key={skill.id || skill.name} className="lg lg--card pf-skill-card">
            <div className="pf-skill-card__top">
              <div className="pf-skill-card__logo" aria-hidden="true">
                {skill.logoUrl ? (
                  <img src={skill.logoUrl} alt="" />
                ) : (
                  <Icon name={skill.icon || 'zap'} className="ic" />
                )}
              </div>
              <div>
                <h3>{skill.name}</h3>
                {skill.level ? <span className="pf-skill-card__level">{skill.level}</span> : null}
              </div>
            </div>
            {skill.summary ? <p className="pf-skill-card__summary">{skill.summary}</p> : null}
            {skill.details && mode !== 'home' ? <p className="pf-skill-card__details">{skill.details}</p> : null}
            {skill.details && mode === 'home' ? (
              <p className="pf-skill-card__details">{skill.details.slice(0, 140)}{skill.details.length > 140 ? '…' : ''}</p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  )
}
