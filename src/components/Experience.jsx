import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function Experience({ mode = 'page', limit }) {
  const { experience } = useContent()
  const list = [...(experience || [])]
    .filter((item) => item.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
  const items = typeof limit === 'number' ? list.slice(0, limit) : list

  if (!items.length) return null

  return (
    <section className="pf-experience" id="experience">
      <div className="pf-section-head">
        <h2 className="pf-section-title">Experience</h2>
        {mode === 'home' ? (
          <Link to="/experience" className="pf-text-link">
            View all
            <Icon name="chevron-right" className="ic" />
          </Link>
        ) : null}
      </div>
      <div className="pf-experience__list">
        {items.map((item) => (
          <article key={item.id} className="lg lg--card pf-experience__card">
            <div className="pf-experience__top">
              <div>
                <h3>{item.role}</h3>
                <p className="pf-experience__company">{item.company}</p>
              </div>
              <p className="pf-experience__dates">
                {item.startDate}
                {item.endDate ? ` — ${item.endDate}` : ''}
              </p>
            </div>
            {item.location ? <p className="pf-experience__location">{item.location}</p> : null}
            {item.description ? <p className="pf-experience__desc">{item.description}</p> : null}
            {item.highlights?.length ? (
              <div className="pf-skill-cloud">
                {item.highlights.map((h) => (
                  <span key={h} className="pf-skill">
                    {h}
                  </span>
                ))}
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  )
}
