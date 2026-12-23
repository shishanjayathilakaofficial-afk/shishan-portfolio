import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function TechAreas({ mode = 'page', limit }) {
  const { techAreas, sections } = useContent()
  if (sections?.techAreas === false) return null

  const areas = [...(techAreas || [])]
    .filter((area) => area.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
  const visibleAreas = typeof limit === 'number' ? areas.slice(0, limit) : areas

  if (!visibleAreas.length) return null

  return (
    <section className="pf-tech" id="tech-areas">
      <div className="pf-section-head">
        <div>
          <p className="pf-kicker">Skills area</p>
          <h2 className="pf-section-title">Mastered Industry Ready Technologies</h2>
        </div>
        {mode === 'home' ? (
          <Link to="/technologies" className="pf-text-link">
            View all
            <Icon name="chevron-right" className="ic" />
          </Link>
        ) : null}
      </div>

      <div className="pf-tech__grid">
        {visibleAreas.map((area) => {
          const items = [...(area.items || [])]
            .filter((item) => item.enabled !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0))

          return (
            <article key={area.id} className="lg lg--card pf-tech-card">
              <div
                className="pf-tech-card__banner"
                style={
                  area.imageUrl
                    ? {
                        backgroundImage: `url(${area.imageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : undefined
                }
              >
                <div className="pf-tech-card__brand">
                  <span className="pf-tech-card__logo">
                    {area.logoUrl ? <img src={area.logoUrl} alt="" /> : <Icon name={area.icon || 'grid'} className="ic" />}
                  </span>
                  <div>
                    <h3>{area.title}</h3>
                    {area.description ? <p>{area.description}</p> : null}
                  </div>
                </div>
              </div>

              {items.length ? (
                <div className="pf-tech-card__items">
                  {items.map((item) => (
                    <div key={item.id} className="pf-tech-item">
                      <span className="pf-tech-item__mark">
                        {item.logoUrl || item.imageUrl ? (
                          <img src={item.logoUrl || item.imageUrl} alt="" />
                        ) : (
                          <Icon name="check" className="ic" />
                        )}
                      </span>
                      <div>
                        <strong>{item.name}</strong>
                        {item.summary ? <p>{item.summary}</p> : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="pf-tech-card__empty">Add technologies for this area in Admin.</p>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
