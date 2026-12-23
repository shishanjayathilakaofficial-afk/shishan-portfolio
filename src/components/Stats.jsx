import Icon from './Icon'
import { useContent } from '../context/ContentContext'

export default function Stats() {
  const { stats } = useContent()
  const items = (stats || []).filter((item) => item.enabled !== false)
  if (!items.length) return null

  return (
    <section className="pf-stats" aria-label="Highlights">
      {items.map((item) => (
        <article key={item.id || item.label} className="lg lg--card pf-stat">
          <Icon name={item.icon || 'grid'} className="ic pf-stat__icon" />
          <div>
            <p className="pf-stat__value">{item.value}</p>
            <p className="pf-stat__label">{item.label}</p>
          </div>
        </article>
      ))}
    </section>
  )
}
