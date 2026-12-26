const STOP_WORDS = new Set([
  'and',
  'for',
  'the',
  'with',
  'from',
  'into',
  'using',
  'tools',
  'designs',
  'engineering',
  'programming',
  'industrial',
  'analysis',
  'systems',
  'system',
])

export function isExternalUrl(link) {
  return typeof link === 'string' && /^https?:\/\//i.test(link.trim())
}

export function getProjectAnchor(project) {
  const base = project.kind === 'mini' ? '/mini-projects' : '/corporate'
  return `${base}#project-${encodeURIComponent(project.id)}`
}

export function getAllEnabledProjects(projects = [], miniProjects = []) {
  const corporate = (projects || [])
    .filter((p) => p.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => ({
      ...p,
      kind: 'corporate',
      kindLabel: 'Corporate',
      pagePath: '/corporate',
      anchorPath: `/corporate#project-${encodeURIComponent(p.id)}`,
    }))

  const mini = (miniProjects || [])
    .filter((p) => p.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => ({
      ...p,
      kind: 'mini',
      kindLabel: 'Mini Project',
      pagePath: '/mini-projects',
      anchorPath: `/mini-projects#project-${encodeURIComponent(p.id)}`,
    }))

  return [...corporate, ...mini]
}

function extractTokens(text) {
  if (!text) return []
  const cleaned = String(text)
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim()

  const parts = cleaned.split(/\s+/).filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
  const tokens = new Set(parts)

  // Helpful multi-word phrases & domain synonyms
  if (cleaned.includes('opc ua') || cleaned.includes('opcua')) tokens.add('opc')
  if (cleaned.includes('iiot') || cleaned.includes('iot')) {
    tokens.add('iiot')
    tokens.add('iot')
  }
  if (cleaned.includes('machine vision') || cleaned.includes('opencv') || cleaned.includes('cognex')) {
    tokens.add('vision')
  }
  if (cleaned.includes('scada') || cleaned.includes('hmi')) {
    tokens.add('scada')
    tokens.add('hmi')
  }
  if (cleaned.includes('plc')) tokens.add('plc')

  return [...tokens]
}

function matchProjectsByTerms(terms, allProjects) {
  const tokens = [...new Set(terms.flatMap(extractTokens))]
  if (!tokens.length) return []

  return allProjects.filter((project) => {
    const haystack = ` ${project.title || ''} ${project.category || ''} ${project.description || ''} `
      .toLowerCase()
      .replace(/[^a-z0-9+]+/g, ' ')
    return tokens.some((token) => haystack.includes(` ${token} `))
  })
}

function resolveByIds(ids, allProjects) {
  if (!Array.isArray(ids) || !ids.length) return []
  const byId = new Map(allProjects.map((p) => [p.id, p]))
  const seen = new Set()
  const out = []
  for (const id of ids) {
    if (seen.has(id)) continue
    const project = byId.get(id)
    if (project) {
      seen.add(id)
      out.push(project)
    }
  }
  return out
}

export function getProjectsForSkill(skill, projects = [], miniProjects = []) {
  if (!skill) return []
  const all = getAllEnabledProjects(projects, miniProjects)
  if (Array.isArray(skill.projectIds) && skill.projectIds.length > 0) {
    return resolveByIds(skill.projectIds, all)
  }
  return matchProjectsByTerms([skill.name], all)
}

export function getProjectsForTechItem(item, projects = [], miniProjects = []) {
  if (!item) return []
  const all = getAllEnabledProjects(projects, miniProjects)
  if (Array.isArray(item.projectIds) && item.projectIds.length > 0) {
    return resolveByIds(item.projectIds, all)
  }
  return matchProjectsByTerms([item.name], all)
}

export function getProjectsForTechArea(area, projects = [], miniProjects = []) {
  if (!area) return []
  const all = getAllEnabledProjects(projects, miniProjects)
  const enabledItems = (area.items || []).filter((i) => i.enabled !== false)

  const explicitIds = [
    ...(Array.isArray(area.projectIds) ? area.projectIds : []),
    ...enabledItems.flatMap((i) => (Array.isArray(i.projectIds) ? i.projectIds : [])),
  ]

  if (explicitIds.length > 0) {
    return resolveByIds(explicitIds, all)
  }

  const terms = [area.title, ...enabledItems.map((i) => i.name)]
  return matchProjectsByTerms(terms, all)
}

export function getSkillsForProject(projectId, skills = [], projects = [], miniProjects = []) {
  return (skills || [])
    .filter((s) => s.enabled !== false)
    .filter((skill) => getProjectsForSkill(skill, projects, miniProjects).some((p) => p.id === projectId))
}

export function getTechAreasForProject(projectId, techAreas = [], projects = [], miniProjects = []) {
  return (techAreas || [])
    .filter((a) => a.enabled !== false)
    .filter((area) => getProjectsForTechArea(area, projects, miniProjects).some((p) => p.id === projectId))
}
