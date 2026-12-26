import { Link } from 'react-router-dom'
import Icon from './Icon'
import { useContent } from '../context/ContentContext'
import { isExternalUrl } from '../lib/projectLinks'

const MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  sept: 8,
  oct: 9,
  nov: 10,
  dec: 11,
}

function parseDateValue(raw) {
  if (!raw) return null
  const text = String(raw).trim()
  if (!text) return null
  if (/^(present|current|now)$/i.test(text)) {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth(), hasMonth: true }
  }
  // YYYY-MM
  const iso = text.match(/^(\d{4})-(\d{1,2})$/)
  if (iso) return { year: Number(iso[1]), month: Math.max(0, Math.min(11, Number(iso[2]) - 1)), hasMonth: true }
  // Mon YYYY or Month YYYY
  const monYear = text.match(/^([a-zA-Z]+)\.?\s+(\d{4})$/)
  if (monYear) {
    const key = monYear[1].toLowerCase().slice(0, 4)
    const month = MONTHS[key] ?? MONTHS[key.slice(0, 3)]
    if (month !== undefined) return { year: Number(monYear[2]), month, hasMonth: true }
  }
  // YYYY only
  const yr = text.match(/^(\d{4})$/)
  if (yr) return { year: Number(yr[1]), month: 0, hasMonth: false }
  return null
}

function formatMonthsDuration(totalMonths) {
  if (!Number.isFinite(totalMonths) || totalMonths <= 0) return ''
  const yrs = Math.floor(totalMonths / 12)
  const mos = totalMonths % 12
  const parts = []
  if (yrs) parts.push(`${yrs} yr${yrs === 1 ? '' : 's'}`)
  if (mos) parts.push(`${mos} mo${mos === 1 ? '' : 's'}`)
  return parts.join(' ')
}

function computeDuration(startDate, endDate) {
  const start = parseDateValue(startDate)
  const end = parseDateValue(endDate || 'Present')
  if (!start || !end) return ''
  const months = (end.year - start.year) * 12 + (end.month - start.month) + 1
  if (months <= 0) return ''
  if (!start.hasMonth && !end.hasMonth) {
    const yrs = Math.max(1, end.year - start.year)
    return `${yrs} yr${yrs === 1 ? '' : 's'}`
  }
  return formatMonthsDuration(months)
}

function computeGroupDuration(roles) {
  const starts = roles.map((r) => parseDateValue(r.startDate)).filter(Boolean)
  const ends = roles.map((r) => parseDateValue(r.endDate || 'Present')).filter(Boolean)
  if (!starts.length || !ends.length) return ''
  const minStart = starts.reduce((a, b) => (a.year * 12 + a.month <= b.year * 12 + b.month ? a : b))
  const maxEnd = ends.reduce((a, b) => (a.year * 12 + a.month >= b.year * 12 + b.month ? a : b))
  const months = (maxEnd.year - minStart.year) * 12 + (maxEnd.month - minStart.month) + 1
  return formatMonthsDuration(months)
}

function companyInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return 'CO'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

function groupByCompany(items) {
  const groups = []
  const byKey = new Map()
  for (const item of items) {
    const key = (item.company || item.id).trim().toLowerCase()
    if (byKey.has(key)) {
      const group = byKey.get(key)
      group.roles.push(item)
      if (!group.companyLogoUrl && item.companyLogoUrl) group.companyLogoUrl = item.companyLogoUrl
      if (!group.companyUrl && item.companyUrl) group.companyUrl = item.companyUrl
      if (!group.location && item.location) group.location = item.location
    } else {
      const group = {
        key,
        company: item.company || 'Company',
        companyLogoUrl: item.companyLogoUrl || '',
        companyUrl: item.companyUrl || '',
        location: item.location || '',
        roles: [item],
      }
      byKey.set(key, group)
      groups.push(group)
    }
  }
  return groups
}

function renderDescription(text) {
  if (!text) return null
  const lines = String(text)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const bulletLines = lines.filter((l) => /^[-•*]\s+/.test(l))
  if (bulletLines.length === lines.length && bulletLines.length > 0) {
    return (
      <ul className="pf-li-exp__bullets">
        {bulletLines.map((line, i) => (
          <li key={i}>{line.replace(/^[-•*]\s+/, '')}</li>
        ))}
      </ul>
    )
  }
  return (
    <div className="pf-li-exp__desc">
      {lines.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  )
}

function findMatchingSkill(label, skills = []) {
  const norm = String(label || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  if (!norm) return null
  return (
    skills.find((s) => {
      if (s.enabled === false) return false
      const sNorm = String(s.name || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
      return sNorm === norm || sNorm.includes(norm) || norm.includes(sNorm)
    }) || null
  )
}

function CompanyLogo({ logoUrl, company, companyUrl }) {
  const inner = logoUrl ? (
    <img src={logoUrl} alt={`${company} logo`} />
  ) : (
    <span className="pf-li-exp__initials" aria-hidden="true">
      {companyInitials(company)}
    </span>
  )

  if (isExternalUrl(companyUrl)) {
    return (
      <a
        href={companyUrl}
        target="_blank"
        rel="noreferrer"
        className="pf-li-exp__logo"
        title={company}
        aria-label={`Visit ${company}`}
      >
        {inner}
      </a>
    )
  }
  return <div className="pf-li-exp__logo">{inner}</div>
}

function RoleHighlights({ highlights, skills, iconName }) {
  if (!highlights?.length) return null
  return (
    <div className="pf-li-exp__skills">
      <Icon name={iconName || 'zap'} className="ic pf-li-exp__skills-ic" />
      <span className="pf-li-exp__skills-label">Skills:</span>
      <div className="pf-li-exp__skills-list">
        {highlights.map((h) => {
          const match = findMatchingSkill(h, skills)
          if (match) {
            return (
              <Link
                key={h}
                to={`/skills/${encodeURIComponent(match.id)}`}
                className="pf-li-exp__skill-pill pf-li-exp__skill-pill--link"
                title={`Explore ${match.name}`}
              >
                {h}
              </Link>
            )
          }
          return (
            <span key={h} className="pf-li-exp__skill-pill">
              {h}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export default function Experience({ mode = 'page', limit }) {
  const { experience, skills, siteIcons } = useContent()
  const list = [...(experience || [])]
    .filter((item) => item.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
  const items = typeof limit === 'number' ? list.slice(0, limit) : list
  const isHero = mode === 'hero'
  const hasMore = (mode === 'home' || isHero) && list.length > items.length

  if (!items.length) return null

  const groups = groupByCompany(items)

  const panel = (
    <div className={`lg lg--card pf-li-exp ${isHero ? 'pf-li-exp--hero' : ''}`}>
      {isHero ? (
        <div className="pf-li-exp__panel-head">
          <div className="pf-li-exp__panel-title">
            <span className="pf-li-exp__panel-badge" aria-hidden="true">
              <Icon name={siteIcons?.experiencePanel || 'factory'} className="ic" />
            </span>
            <div>
              <p className="pf-li-exp__panel-kicker">Career timeline</p>
              <h2 className="pf-li-exp__panel-heading">Experience</h2>
            </div>
          </div>
          <div className="pf-li-exp__panel-actions">
            <Link to="/experience" className="pf-text-link">
              View all
              <Icon name="chevron-right" className="ic" />
            </Link>
          </div>
        </div>
      ) : null}

      {groups.map((group) => {
        const isMulti = group.roles.length > 1
        const totalDuration = isMulti ? computeGroupDuration(group.roles) : ''

        if (!isMulti) {
          const item = group.roles[0]
          const duration = computeDuration(item.startDate, item.endDate)
          const dateText = [item.startDate, item.endDate].filter(Boolean).join(' – ')
          const locationParts = [item.location, item.workMode].filter(Boolean)

          return (
            <article key={item.id} className="pf-li-exp__entry">
              <CompanyLogo
                logoUrl={item.companyLogoUrl}
                company={item.company}
                companyUrl={item.companyUrl}
              />
              <div className="pf-li-exp__body">
                <div className="pf-li-exp__header-row">
                  <div>
                    <h3 className="pf-li-exp__role">{item.role}</h3>
                    <p className="pf-li-exp__company-line">
                      {isExternalUrl(item.companyUrl) ? (
                        <a href={item.companyUrl} target="_blank" rel="noreferrer" className="pf-li-exp__company-link">
                          {item.company}
                        </a>
                      ) : (
                        <span>{item.company}</span>
                      )}
                      {item.employmentType ? <span className="pf-li-exp__dot">·</span> : null}
                      {item.employmentType ? <span>{item.employmentType}</span> : null}
                    </p>
                  </div>
                  <div className="pf-li-exp__meta-col">
                    {dateText ? (
                      <p className="pf-li-exp__meta">
                        <span>{dateText}</span>
                        {duration ? <span className="pf-li-exp__dot">·</span> : null}
                        {duration ? <span>{duration}</span> : null}
                      </p>
                    ) : null}
                    {locationParts.length ? (
                      <p className="pf-li-exp__meta">{locationParts.join(' · ')}</p>
                    ) : null}
                  </div>
                </div>

                {renderDescription(item.description)}
                <RoleHighlights highlights={item.highlights} skills={skills} iconName={siteIcons?.experienceSkill} />
              </div>
            </article>
          )
        }

        return (
          <article key={group.key} className="pf-li-exp__entry pf-li-exp__entry--group">
            <div className="pf-li-exp__group-head">
              <CompanyLogo
                logoUrl={group.companyLogoUrl}
                company={group.company}
                companyUrl={group.companyUrl}
              />
              <div className="pf-li-exp__body">
                <h3 className="pf-li-exp__role">
                  {isExternalUrl(group.companyUrl) ? (
                    <a href={group.companyUrl} target="_blank" rel="noreferrer" className="pf-li-exp__company-link">
                      {group.company}
                    </a>
                  ) : (
                    group.company
                  )}
                </h3>
                {totalDuration ? <p className="pf-li-exp__meta">{totalDuration}</p> : null}
                {group.location ? <p className="pf-li-exp__meta">{group.location}</p> : null}
              </div>
            </div>

            <ol className="pf-li-exp__timeline">
              {group.roles.map((item) => {
                const duration = computeDuration(item.startDate, item.endDate)
                const dateText = [item.startDate, item.endDate].filter(Boolean).join(' – ')
                const locationParts = [item.location, item.workMode].filter(Boolean)

                return (
                  <li key={item.id} className="pf-li-exp__node">
                    <span className="pf-li-exp__rail-dot" aria-hidden="true" />
                    <div className="pf-li-exp__node-body">
                      <div className="pf-li-exp__header-row">
                        <div>
                          <h4 className="pf-li-exp__subrole">{item.role}</h4>
                          {item.employmentType ? (
                            <p className="pf-li-exp__company-line">{item.employmentType}</p>
                          ) : null}
                        </div>
                        <div className="pf-li-exp__meta-col">
                          {dateText ? (
                            <p className="pf-li-exp__meta">
                              <span>{dateText}</span>
                              {duration ? <span className="pf-li-exp__dot">·</span> : null}
                              {duration ? <span>{duration}</span> : null}
                            </p>
                          ) : null}
                          {locationParts.length ? (
                            <p className="pf-li-exp__meta">{locationParts.join(' · ')}</p>
                          ) : null}
                        </div>
                      </div>

                      {renderDescription(item.description)}
                      <RoleHighlights highlights={item.highlights} skills={skills} iconName={siteIcons?.experienceSkill} />
                    </div>
                  </li>
                )
              })}
            </ol>
          </article>
        )
      })}

      {hasMore ? (
        <div className="pf-li-exp__footer">
          <Link to="/experience" className="pf-li-exp__more">
            Show all {list.length} experiences
            <Icon name="chevron-right" className="ic" />
          </Link>
        </div>
      ) : null}
    </div>
  )

  if (isHero) {
    return (
      <div className="pf-hero__exp" id="experience">
        {panel}
      </div>
    )
  }

  return (
    <section className="pf-experience" id="experience">
      <div className="pf-section-head">
        <div>
          <p className="pf-kicker">Career timeline</p>
          <h2 className="pf-section-title">Experience</h2>
        </div>
        {mode === 'home' ? (
          <Link to="/experience" className="pf-text-link">
            View all
            <Icon name="chevron-right" className="ic" />
          </Link>
        ) : null}
      </div>

      {panel}
    </section>
  )
}
