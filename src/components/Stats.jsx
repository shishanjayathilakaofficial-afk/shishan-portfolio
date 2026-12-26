import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'
import { resolveStatItem } from '../lib/stats'

export default function Stats() {
  const content = useContent()
  const items = (content.stats || [])
    .filter((item) => item.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((item) => resolveStatItem(item, content))

  if (!items.length) return null

  return (
    <section className="pf-stats" aria-label="Highlights">
      {items.map((item) => {
        const inner = (
          <>
            <Icon name={item.icon || 'grid'} className="ic pf-stat__icon" />
            <div>
              <p className="pf-stat__value">{item.value}</p>
              <p className="pf-stat__label">{item.label}</p>
            </div>
          </>
        )

        if (item.to) {
          return (
            <Link
              key={item.id || item.label}
              to={item.to}
              className="lg lg--card lg--interactive pf-stat pf-stat--link"
              title={item.title}
            >
              {inner}
            </Link>
          )
        }

        return (
          <article key={item.id || item.label} className="lg lg--card pf-stat" title={item.title}>
            {inner}
          </article>
        )
      })}
    </section>
  )
}
