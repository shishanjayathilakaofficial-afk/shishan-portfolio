import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { RelatedProjectCards, RelatedProjectChips } from '../components/RelatedProjects'
import SiteShell from '../components/SiteShell'
import { useContent } from '../context/ContentContext'
import { getProjectsForTechArea, getProjectsForTechItem } from '../lib/projectLinks'
import { sectionOn } from '../lib/visibility'

export default function TechAreaDetailPage() {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { techAreas, projects, miniProjects, sections } = useContent()

  if (!sectionOn(sections, 'techAreas')) return <Navigate to="/" replace />

  const area = (techAreas || []).find((a) => a.id === id && a.enabled !== false)
  if (!area) {
    return (
      <SiteShell>
        <div className="pf-page-head">
          <Link to="/technologies" className="pf-back-link">
            <Icon name="chevron-left" className="ic" />
            Back to Technologies
          </Link>
          <h1 className="pf-section-title">Technology area not found</h1>
        </div>
      </SiteShell>
    )
  }

  const items = [...(area.items || [])]
    .filter((i) => i.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))

  const selectedItemId = searchParams.get('item') || ''
  const activeItem = items.find((i) => i.id === selectedItemId) || null

  const areaProjects = getProjectsForTechArea(area, projects, miniProjects)
  const displayedProjects = activeItem ? getProjectsForTechItem(activeItem, projects, miniProjects) : areaProjects

  function selectItem(itemId) {
    if (!itemId) {
      setSearchParams({}, { replace: true })
    } else {
      setSearchParams({ item: itemId }, { replace: true })
    }
  }

  return (
    <SiteShell>
      <div className="pf-page-head">
        <Link to="/technologies" className="pf-back-link">
          <Icon name="chevron-left" className="ic" />
          Back to Technologies
        </Link>
        <p className="pf-kicker">Technology deep dive</p>
        <h1 className="pf-section-title">{area.title}</h1>
      </div>

      <article className="lg lg--card pf-tech-detail-hero">
        <div
          className="pf-tech-card__banner pf-tech-card__banner--lg"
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
              <h2>{area.title}</h2>
              {area.description ? <p>{area.description}</p> : null}
            </div>
          </div>
        </div>

        {items.length ? (
          <div className="pf-tech-detail-items">
            <div className="pf-filter-pills" role="tablist" aria-label="Filter by technology">
              <button
                type="button"
                role="tab"
                aria-selected={!activeItem}
                className={`pf-filter-pill ${!activeItem ? 'is-active' : ''}`}
                onClick={() => selectItem('')}
              >
                All in {area.title} ({areaProjects.length})
              </button>
              {items.map((item) => {
                const count = getProjectsForTechItem(item, projects, miniProjects).length
                const active = activeItem?.id === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`pf-filter-pill ${active ? 'is-active' : ''}`}
                    onClick={() => selectItem(item.id)}
                  >
                    {item.name} ({count})
                  </button>
                )
              })}
            </div>

            <div className="pf-tech-detail-grid">
              {items.map((item) => {
                const itemProjects = getProjectsForTechItem(item, projects, miniProjects)
                const active = activeItem?.id === item.id
                return (
                  <div
                    key={item.id}
                    className={`pf-tech-item pf-tech-item--detail ${active ? 'is-selected' : ''}`}
                  >
                    <span className="pf-tech-item__mark">
                      {item.logoUrl || item.imageUrl ? (
                        <img src={item.logoUrl || item.imageUrl} alt="" />
                      ) : (
                        <Icon name="check" className="ic" />
                      )}
                    </span>
                    <div className="pf-tech-item__body">
                      <div className="pf-tech-item__row">
                        <button
                          type="button"
                          className="pf-tech-item__title-btn"
                          onClick={() => selectItem(active ? '' : item.id)}
                        >
                          <strong>{item.name}</strong>
                        </button>
                        <span className="pf-tech-item__count">
                          {itemProjects.length} project{itemProjects.length === 1 ? '' : 's'}
                        </span>
                      </div>
                      {item.summary ? <p>{item.summary}</p> : null}
                      <RelatedProjectChips projects={itemProjects} label="" compact />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : null}
      </article>

      <section className="pf-detail-section">
        <div className="pf-section-head">
          <div>
            <p className="pf-kicker">Related work</p>
            <h2 className="pf-section-title">
              Projects using {activeItem ? activeItem.name : area.title} ({displayedProjects.length})
            </h2>
          </div>
          {activeItem ? (
            <button type="button" className="pf-text-link pf-text-link--btn" onClick={() => selectItem('')}>
              Show all in {area.title}
            </button>
          ) : (
            <Link to="/corporate" className="pf-text-link">
              All Corporate Projects
              <Icon name="chevron-right" className="ic" />
            </Link>
          )}
        </div>

        <RelatedProjectCards
          projects={displayedProjects}
          emptyText={`No projects are linked to ${activeItem ? activeItem.name : area.title} yet. Link projects from Admin → Technologies.`}
        />
      </section>
    </SiteShell>
  )
}
