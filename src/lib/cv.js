import { getProjectKpis } from './projectKpis'
import { computeExperienceSummary, parseExperienceDate } from './stats'

export const defaultCvConfig = {
  headline: '',
  summary: '',
  phone: '',
  website: '',
  workAuthorization: 'Open to EU & International Relocation',
  includeMiniProjects: true,
  includeNdaNote: true,
  education: [],
  certifications: [],
  languages: [
    { id: 'lang-en', name: 'English', level: 'Full Professional Proficiency' },
  ],
}

export function mergeCvConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    ...defaultCvConfig,
    ...src,
    education: Array.isArray(src.education) ? src.education : defaultCvConfig.education,
    certifications: Array.isArray(src.certifications) ? src.certifications : defaultCvConfig.certifications,
    languages: Array.isArray(src.languages) ? src.languages : defaultCvConfig.languages,
  }
}

export function cleanEmail(raw) {
  if (!raw) return ''
  const v = String(raw).replace(/^mailto:/i, '').trim()
  if (!v || /example\.com/i.test(v)) return ''
  return v
}

export function cleanGithub(raw) {
  if (!raw) return ''
  const v = String(raw).trim().replace(/\/+$/, '')
  return /^https?:\/\/(www\.)?github\.com\/[^/]+/i.test(v) ? v : ''
}

export function formatRolePeriod(startDate, endDate) {
  const start = parseExperienceDate(startDate)
  const end = parseExperienceDate(endDate || 'Present')
  const range = `${startDate || ''} – ${endDate || 'Present'}`.replace(/^\s*–\s*/, '').trim()
  if (!start || !end) return range
  const months = (end.year - start.year) * 12 + (end.month - start.month) + 1
  if (months <= 0) return range
  const yrs = Math.floor(months / 12)
  const mos = months % 12
  const parts = []
  if (yrs) parts.push(`${yrs} yr${yrs === 1 ? '' : 's'}`)
  if (mos) parts.push(`${mos} mo${mos === 1 ? '' : 's'}`)
  return parts.length ? `${range} (${parts.join(' ')})` : range
}

export function buildCvModel(content = {}, overrides = {}) {
  const profile = content.profile || {}
  const cv = { ...mergeCvConfig(content.cvConfig), ...overrides }

  const experience = [...(content.experience || [])]
    .filter((e) => e.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))

  const expSummary = computeExperienceSummary(experience)

  const corporateProjects = [...(content.projects || [])]
    .filter((p) => p.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => ({ ...p, kind: 'corporate', resolvedKpis: getProjectKpis(p) }))

  const miniProjects = cv.includeMiniProjects
    ? [...(content.miniProjects || [])]
        .filter((p) => p.enabled !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((p) => ({ ...p, kind: 'mini', resolvedKpis: getProjectKpis(p) }))
    : []

  const techAreas = [...(content.techAreas || [])]
    .filter((a) => a.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((area) => ({
      id: area.id,
      title: area.title,
      items: [...(area.items || [])]
        .filter((i) => i.enabled !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((i) => i.name)
        .filter(Boolean),
    }))
    .filter((a) => a.items.length > 0)

  const listedTechNames = new Set(techAreas.flatMap((a) => a.items.map((n) => n.toLowerCase())))
  const extraSkills = [...(content.skills || [])]
    .filter((s) => s.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((s) => s.name)
    .filter((name) => name && !listedTechNames.has(name.toLowerCase()))

  const email = cleanEmail(profile.email)
  const github = cleanGithub(profile.github)
  const website = String(cv.website || '').trim()
  const phone = String(cv.phone || '').trim()

  const contactItems = [
    profile.location,
    cv.workAuthorization,
    email,
    phone,
    github ? github.replace(/^https?:\/\//i, '') : '',
    website ? website.replace(/^https?:\/\//i, '') : '',
  ].filter(Boolean)

  const defaultSummary = [
    `${cv.headline || profile.role || 'Automation & IoT Engineer'} with ${expSummary.displayValue} ${
      expSummary.unit
    } of hands-on industrial delivery experience.`,
    profile.bio || '',
  ]
    .filter(Boolean)
    .join(' ')

  return {
    name: profile.name || 'Shishan Jayathilaka',
    headline: cv.headline || profile.role || 'Automation & IoT Engineer',
    summary: String(cv.summary || '').trim() || defaultSummary,
    contactItems,
    includeNdaNote: cv.includeNdaNote !== false,
    includeMiniProjects: cv.includeMiniProjects !== false,
    experience,
    corporateProjects,
    miniProjects,
    techAreas,
    extraSkills,
    education: cv.education.filter((e) => e.degree || e.institution),
    certifications: cv.certifications.filter((c) => c.name),
    languages: cv.languages.filter((l) => l.name),
  }
}

export function buildAtsPlainText(content, overrides = {}) {
  const m = buildCvModel(content, overrides)
  const lines = []

  lines.push(m.name.toUpperCase())
  lines.push(m.headline)
  if (m.contactItems.length) lines.push(m.contactItems.join(' | '))
  lines.push('')

  lines.push('PROFESSIONAL SUMMARY')
  lines.push(m.summary)
  lines.push('')

  if (m.experience.length) {
    lines.push('WORK EXPERIENCE')
    for (const exp of m.experience) {
      const meta = [exp.company, exp.employmentType, exp.location, exp.workMode].filter(Boolean).join(' · ')
      lines.push(`${exp.role} — ${meta}`)
      lines.push(formatRolePeriod(exp.startDate, exp.endDate))
      const bullets = String(exp.description || '')
        .split('\n')
        .map((s) => s.replace(/^[-•*]\s*/, '').trim())
        .filter(Boolean)
      for (const b of bullets) lines.push(`- ${b}`)
      if (Array.isArray(exp.highlights) && exp.highlights.length) {
        lines.push(`  Key Technologies: ${exp.highlights.join(', ')}`)
      }
      lines.push('')
    }
  }

  const allProjects = [...m.corporateProjects, ...m.miniProjects]
  if (allProjects.length) {
    lines.push('SELECTED ENGINEERING PROJECTS')
    if (m.includeNdaNote) {
      lines.push(
        '(Industrial corporate deliverables abstracted to protect client NDA; architectures and metrics reflect real delivery.)',
      )
    }
    for (const p of allProjects) {
      const kindTag = p.kind === 'mini' ? 'Engineering Tool / Mini Project' : 'Corporate Delivery'
      lines.push(`${p.title} (${p.category || kindTag})`)
      if (p.description) lines.push(`- Overview: ${p.description}`)
      if (Array.isArray(p.architecture) && p.architecture.length) {
        lines.push(`- Architecture: ${p.architecture.join(' -> ')}`)
      }
      if (p.solution) lines.push(`- Implementation: ${p.solution}`)
      if (p.resolvedKpis.length) {
        const kpiLine = p.resolvedKpis
          .map((k) => {
            if (k.key === 'cost') {
              return `Cost Saved: ${k.heroValue} (${k.subBadge})`
            }
            return `${k.shortLabel}: ${k.heroValue}${k.hasComparison ? ` (${k.beforeDisplay} -> ${k.afterDisplay})` : ''}`
          })
          .join(' | ')
        lines.push(`- Quantified Impact: ${kpiLine}`)
      }
      lines.push('')
    }
  }

  if (m.techAreas.length || m.extraSkills.length) {
    lines.push('TECHNICAL SKILLS')
    for (const area of m.techAreas) {
      lines.push(`- ${area.title}: ${area.items.join(', ')}`)
    }
    if (m.extraSkills.length) {
      lines.push(`- Additional Core Skills: ${m.extraSkills.join(', ')}`)
    }
    lines.push('')
  }

  if (m.education.length) {
    lines.push('EDUCATION')
    for (const edu of m.education) {
      lines.push(`${edu.degree} — ${[edu.institution, edu.location].filter(Boolean).join(', ')}`)
      if (edu.period) lines.push(edu.period)
      if (edu.details) lines.push(`- ${edu.details}`)
      lines.push('')
    }
  }

  if (m.certifications.length) {
    lines.push('CERTIFICATIONS & LICENSES')
    for (const cert of m.certifications) {
      lines.push(`- ${cert.name}${cert.issuer ? ` — ${cert.issuer}` : ''}${cert.year ? ` (${cert.year})` : ''}`)
    }
    lines.push('')
  }

  if (m.languages.length) {
    lines.push('LANGUAGES')
    lines.push(m.languages.map((l) => `${l.name}${l.level ? ` (${l.level})` : ''}`).join(' | '))
  }

  return lines.join('\n').trim() + '\n'
}
