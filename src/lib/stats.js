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

export function parseExperienceDate(raw) {
  if (!raw) return null
  const text = String(raw).trim()
  if (!text) return null
  if (/^(present|current|now)$/i.test(text)) {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth(), hasMonth: true, isPresent: true }
  }
  const iso = text.match(/^(\d{4})-(\d{1,2})$/)
  if (iso) {
    return {
      year: Number(iso[1]),
      month: Math.max(0, Math.min(11, Number(iso[2]) - 1)),
      hasMonth: true,
      isPresent: false,
    }
  }
  const monYear = text.match(/^([a-zA-Z]+)\.?\s+(\d{4})$/)
  if (monYear) {
    const key = monYear[1].toLowerCase().slice(0, 4)
    const month = MONTHS[key] ?? MONTHS[key.slice(0, 3)]
    if (month !== undefined) {
      return { year: Number(monYear[2]), month, hasMonth: true, isPresent: false }
    }
  }
  const yr = text.match(/^(\d{4})$/)
  if (yr) {
    return { year: Number(yr[1]), month: 0, hasMonth: false, isPresent: false }
  }
  return null
}

function formatMonthsHuman(totalMonths) {
  if (!totalMonths || totalMonths <= 0) return '0 mos'
  const yrs = Math.floor(totalMonths / 12)
  const mos = totalMonths % 12
  const parts = []
  if (yrs) parts.push(`${yrs} yr${yrs === 1 ? '' : 's'}`)
  if (mos) parts.push(`${mos} mo${mos === 1 ? '' : 's'}`)
  return parts.join(' ')
}

export function computeExperienceSummary(experience = []) {
  const enabled = (experience || []).filter((item) => item.enabled !== false)
  const intervals = []
  let hasOngoing = false
  const companies = new Set()

  for (const role of enabled) {
    if (role.company) companies.add(String(role.company).trim().toLowerCase())
    const start = parseExperienceDate(role.startDate)
    const end = parseExperienceDate(role.endDate || 'Present')
    if (!start || !end) continue
    if (end.isPresent) hasOngoing = true
    const startIdx = start.year * 12 + start.month
    const endIdx = end.year * 12 + end.month
    if (endIdx >= startIdx) {
      intervals.push([startIdx, endIdx])
    }
  }

  // Merge overlapping month intervals so concurrent roles are never double-counted
  intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const merged = []
  for (const [s, e] of intervals) {
    if (!merged.length || s > merged[merged.length - 1][1] + 1) {
      merged.push([s, e])
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e)
    }
  }

  const totalMonths = merged.reduce((sum, [s, e]) => sum + (e - s + 1), 0)
  const years = Math.floor(totalMonths / 12)
  const remainderMonths = totalMonths % 12

  let displayValue = '0'
  let unit = 'years'
  if (totalMonths > 0 && totalMonths < 12) {
    displayValue = `${totalMonths}`
    unit = 'months'
  } else if (years >= 1) {
    displayValue = hasOngoing || remainderMonths > 0 ? `${years}+` : `${years}`
    unit = 'years'
  }

  const roleCount = enabled.length
  const companyCount = companies.size
  const detail =
    totalMonths > 0
      ? `${formatMonthsHuman(totalMonths)} across ${roleCount} role${roleCount === 1 ? '' : 's'}${
          companyCount ? ` · ${companyCount} compan${companyCount === 1 ? 'y' : 'ies'}` : ''
        }`
      : 'Add roles in Experience to auto-calculate'

  return {
    totalMonths,
    years,
    remainderMonths,
    hasOngoing,
    roleCount,
    companyCount,
    displayValue,
    unit,
    detail,
  }
}

export function computeDynamicMetrics(content = {}) {
  const corporateProjects = (content.projects || []).filter((p) => p.enabled !== false)
  const miniProjects = (content.miniProjects || []).filter((p) => p.enabled !== false)
  const totalProjects = corporateProjects.length + miniProjects.length

  const experience = computeExperienceSummary(content.experience)

  const enabledAreas = (content.techAreas || []).filter((a) => a.enabled !== false)
  const coreDomains = enabledAreas.length
  const techItems = enabledAreas.reduce(
    (sum, area) => sum + (area.items || []).filter((i) => i.enabled !== false).length,
    0,
  )

  const enabledSkills = (content.skills || []).filter((s) => s.enabled !== false)

  return {
    totalProjects,
    corporateCount: corporateProjects.length,
    miniCount: miniProjects.length,
    experience,
    coreDomains,
    techItems,
    skillsCount: enabledSkills.length,
  }
}

export function detectAutoSource(item) {
  const id = String(item?.id || '').toLowerCase()
  const label = String(item?.label || '').toLowerCase()

  if (id === 's1' || /project/.test(label)) return 'projects'
  if (id === 's2' || /experience|year/.test(label)) return 'experience'
  if (id === 's3' || /domain|area/.test(label)) return 'domains'
  if (id === 's4' || /tech|tool|smart manufacturing/.test(label)) return 'technologies'
  if (/skill/.test(label)) return 'skills'
  return 'manual'
}

export function resolveStatItem(item, content) {
  const metrics = computeDynamicMetrics(content)
  const source = detectAutoSource(item)

  if (source === 'projects') {
    return {
      ...item,
      value: String(metrics.totalProjects),
      label: item.label || 'Projects Delivered',
      to: '/corporate',
      auto: true,
      sourceLabel: 'Auto · Projects',
      title: `${metrics.corporateCount} corporate · ${metrics.miniCount} mini projects`,
    }
  }

  if (source === 'experience') {
    const rawLabel = item.label || 'Years Experience'
    const label =
      metrics.experience.unit === 'months' && /years/i.test(rawLabel)
        ? rawLabel.replace(/years/i, 'Months')
        : rawLabel
    return {
      ...item,
      value: metrics.experience.displayValue,
      label,
      to: '/experience',
      auto: true,
      sourceLabel: 'Auto · Experience',
      title: metrics.experience.detail,
    }
  }

  if (source === 'domains') {
    return {
      ...item,
      value: String(metrics.coreDomains),
      label: item.label || 'Core Domains',
      to: '/technologies',
      auto: true,
      sourceLabel: 'Auto · Tech Areas',
      title: `${metrics.coreDomains} enabled technology domains`,
    }
  }

  if (source === 'technologies') {
    const isLegacyStatic = /^smart manufacturing$/i.test(String(item.label || '').trim())
    return {
      ...item,
      value: String(metrics.techItems || metrics.skillsCount),
      label: isLegacyStatic ? 'Technologies Mastered' : item.label || 'Technologies Mastered',
      to: '/technologies',
      auto: true,
      sourceLabel: 'Auto · Technologies',
      title: `${metrics.techItems} tools across ${metrics.coreDomains} domains`,
    }
  }

  if (source === 'skills') {
    return {
      ...item,
      value: String(metrics.skillsCount),
      label: item.label || 'Core Skills',
      to: '/skills',
      auto: true,
      sourceLabel: 'Auto · Skills',
      title: `${metrics.skillsCount} enabled skills`,
    }
  }

  return {
    ...item,
    auto: false,
    sourceLabel: 'Manual',
    title: item.label,
  }
}
