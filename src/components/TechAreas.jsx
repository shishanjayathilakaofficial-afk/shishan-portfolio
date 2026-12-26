import { Link } from 'react-router-dom'
import Icon from './Icon'
import { RelatedProjectChips } from './RelatedProjects'
import { useContent } from '../context/ContentContext'
import { getProjectsForTechArea, getProjectsForTechItem } from '../lib/projectLinks'

export default function TechAreas({ mode = 'page', limit }) {
  const { techAreas, sections, projects, miniProjects } = useContent()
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
          const areaProjects = getProjectsForTechArea(area, projects, miniProjects)
          const areaPath = `/technologies/${encodeURIComponent(area.id)}`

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
                  <div className="pf-tech-card__heading">
                    <h3>
                      <Link to={areaPath} className="pf-card-title-link">
                        {area.title}
                      </Link>
                    </h3>
                    {area.description ? <p>{area.description}</p> : null}
                  </div>
                </div>
              </div>

              {items.length ? (
                <div className="pf-tech-card__items">
                  {items.map((item) => {
                    const itemProjects = getProjectsForTechItem(item, projects, miniProjects)
                    const itemPath = `${areaPath}?item=${encodeURIComponent(item.id)}`
                    return (
                      <div key={item.id} className="pf-tech-item">
                        <span className="pf-tech-item__mark">
                          {item.logoUrl || item.imageUrl ? (
                            <img src={item.logoUrl || item.imageUrl} alt="" loading="lazy" decoding="async" />
                          ) : (
                            <Icon name={item.icon || 'check'} className="ic" />
                          )}
                        </span>
                        <div className="pf-tech-item__body">
                          <div className="pf-tech-item__row">
                            <strong>
                              <Link to={itemPath} className="pf-card-title-link">
                                {item.name}
                              </Link>
                            </strong>
                            {itemProjects.length ? (
                              <Link to={itemPath} className="pf-tech-item__deep">
                                {itemProjects.length} project{itemProjects.length === 1 ? '' : 's'}
                                <Icon name="chevron-right" className="ic" />
                              </Link>
                            ) : null}
                          </div>
                          {item.summary ? <p>{item.summary}</p> : null}
                          {mode !== 'home' && itemProjects.length ? (
                            <RelatedProjectChips projects={itemProjects} label="" compact />
                          ) : null}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="pf-tech-card__empty">Add technologies for this area in Admin.</p>
              )}

              {mode === 'home' && areaProjects.length ? (
                <div className="pf-tech-card__rel">
                  <RelatedProjectChips projects={areaProjects.slice(0, 2)} label="Related projects" compact />
                </div>
              ) : null}

              <div className="pf-card-footer pf-tech-card__footer">
                <Link to={areaPath} className="pf-deep-link">
                  Explore deeper
                  {areaProjects.length
                    ? ` · ${areaProjects.length} related project${areaProjects.length === 1 ? '' : 's'}`
                    : ''}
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
