import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getSupabase, hasSupabaseWriteAccess, isSupabaseConfigured } from '../src/lib/supabase.js'
import { defaultContent, normalizeContent } from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const localContentPath = path.join(__dirname, 'data', 'content.json')

const PROFILE_ID = 1

const profileColumns = {
  monogram: 'monogram',
  name: 'name',
  role: 'role',
  bio: 'bio',
  location: 'location',
  company: 'company',
  companyRole: 'company_role',
  experienceYears: 'experience_years',
  email: 'email',
  linkedin: 'linkedin',
  github: 'github',
  cvUrl: 'cv_url',
  available: 'available',
  badge: 'badge',
  photoUrl: 'photo_url',
  backdropUrl: 'backdrop_url',
  aboutText: 'about_text',
  contactHeadline: 'contact_headline',
  contactText: 'contact_text',
}

const mappers = {
  stats: {
    table: 'stats',
    toRow: (s, i) => ({
      id: s.id,
      value: s.value || '',
      label: s.label || '',
      icon: s.icon || 'grid',
      enabled: s.enabled !== false,
      sort_order: Number(s.order ?? i + 1),
    }),
    fromRow: (r) => ({
      id: r.id,
      value: r.value,
      label: r.label,
      icon: r.icon,
      enabled: r.enabled,
      order: r.sort_order,
    }),
  },
  skills: {
    table: 'skills',
    toRow: (s, i) => ({
      id: s.id,
      name: s.name || 'Skill',
      icon: s.icon || 'zap',
      logo_url: s.logoUrl || '',
      level: s.level || 'Skilled',
      summary: s.summary || '',
      details: s.details || '',
      project_ids: Array.isArray(s.projectIds) ? s.projectIds : [],
      enabled: s.enabled !== false,
      sort_order: Number(s.order ?? i + 1),
    }),
    fromRow: (r) => ({
      id: r.id,
      name: r.name,
      icon: r.icon,
      logoUrl: r.logo_url,
      level: r.level,
      summary: r.summary,
      details: r.details,
      projectIds: Array.isArray(r.project_ids) ? r.project_ids : [],
      enabled: r.enabled,
      order: r.sort_order,
    }),
  },
  projects: {
    table: 'projects',
    toRow: (p, i, kind) => ({
      id: p.id,
      kind,
      title: p.title || 'Untitled project',
      category: p.category || '',
      description: p.description || '',
      icon: p.icon || '',
      image_url: p.imageUrl || '',
      link: p.link || '',
      featured: p.featured !== false,
      enabled: p.enabled !== false,
      sort_order: Number(p.order ?? i + 1),
    }),
    fromRow: (r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      description: r.description,
      icon: r.icon || '',
      imageUrl: r.image_url,
      link: r.link,
      featured: r.featured,
      enabled: r.enabled,
      order: r.sort_order,
    }),
  },
  experience: {
    table: 'experience',
    toRow: (e, i) => ({
      id: e.id,
      company: e.company || '',
      company_logo_url: e.companyLogoUrl || '',
      company_url: e.companyUrl || '',
      role: e.role || '',
      employment_type: e.employmentType || '',
      location: e.location || '',
      work_mode: e.workMode || '',
      start_date: e.startDate || '',
      end_date: e.endDate || '',
      description: e.description || '',
      highlights: Array.isArray(e.highlights) ? e.highlights : [],
      enabled: e.enabled !== false,
      sort_order: Number(e.order ?? i + 1),
    }),
    fromRow: (r) => ({
      id: r.id,
      company: r.company || '',
      companyLogoUrl: r.company_logo_url || '',
      companyUrl: r.company_url || '',
      role: r.role || '',
      employmentType: r.employment_type || '',
      location: r.location || '',
      workMode: r.work_mode || '',
      startDate: r.start_date || '',
      endDate: r.end_date || '',
      description: r.description || '',
      highlights: r.highlights || [],
      enabled: r.enabled !== false,
      order: r.sort_order,
    }),
  },
  techAreas: {
    table: 'tech_areas',
    toRow: (a, i) => ({
      id: a.id,
      title: a.title || 'Technology area',
      description: a.description || '',
      icon: a.icon || 'grid',
      image_url: a.imageUrl || '',
      logo_url: a.logoUrl || '',
      project_ids: Array.isArray(a.projectIds) ? a.projectIds : [],
      enabled: a.enabled !== false,
      sort_order: Number(a.order ?? i + 1),
    }),
    fromRow: (r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      icon: r.icon,
      imageUrl: r.image_url,
      logoUrl: r.logo_url,
      projectIds: Array.isArray(r.project_ids) ? r.project_ids : [],
      enabled: r.enabled,
      order: r.sort_order,
      items: [],
    }),
  },
  techItems: {
    table: 'tech_items',
    toRow: (t, i, areaId) => ({
      id: t.id,
      area_id: areaId,
      name: t.name || 'Technology',
      icon: t.icon || 'check',
      logo_url: t.logoUrl || '',
      image_url: t.imageUrl || '',
      summary: t.summary || '',
      project_ids: Array.isArray(t.projectIds) ? t.projectIds : [],
      enabled: t.enabled !== false,
      sort_order: Number(t.order ?? i + 1),
    }),
    fromRow: (r) => ({
      id: r.id,
      name: r.name,
      icon: r.icon || 'check',
      logoUrl: r.logo_url,
      imageUrl: r.image_url,
      summary: r.summary,
      projectIds: Array.isArray(r.project_ids) ? r.project_ids : [],
      enabled: r.enabled,
      order: r.sort_order,
    }),
  },
}

const settingKeys = {
  sections: 'sections',
  homepage: 'homepage',
  navLinks: 'nav_links',
  siteIcons: 'site_icons',
  projectDetails: 'project_details',
  cvConfig: 'cv_config',
}

function check(result, label) {
  if (result.error) {
    throw new Error(`Supabase ${label}: ${result.error.message}`)
  }
  return result.data
}

function profileToRow(profile) {
  const row = { id: PROFILE_ID, updated_at: new Date().toISOString() }
  for (const [key, column] of Object.entries(profileColumns)) {
    if (key === 'available') row[column] = profile.available !== false
    else row[column] = profile[key] ?? ''
  }
  return row
}

function profileFromRow(row) {
  const profile = {}
  for (const [key, column] of Object.entries(profileColumns)) {
    profile[key] = row[column]
  }
  return profile
}

function readLocalContent() {
  if (fs.existsSync(localContentPath)) {
    return normalizeContent(JSON.parse(fs.readFileSync(localContentPath, 'utf8')))
  }
  return normalizeContent(defaultContent)
}

async function upsertResilient(table, rows) {
  const db = getSupabase()
  let payload = rows.map((r) => ({ ...r }))
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const res = await db.from(table).upsert(payload, { onConflict: 'id' })
    if (!res.error) return res.data
    const match = res.error.message?.match(/Could not find the '([^']+)' column/i)
    if (!match) {
      throw new Error(`Supabase upsert ${table}: ${res.error.message}`)
    }
    const missingCol = match[1]
    payload = payload.map((row) => {
      const next = { ...row }
      delete next[missingCol]
      return next
    })
  }
  throw new Error(`Supabase upsert ${table}: too many missing columns`)
}

async function syncTable(table, rows, scope) {
  const db = getSupabase()
  if (rows.length) {
    await upsertResilient(table, rows)
  }
  let query = db.from(table).select('id')
  if (scope) query = query.eq(scope.column, scope.value)
  const existing = check(await query, `list ${table}`) || []
  const keep = new Set(rows.map((r) => r.id))
  const removed = existing.map((r) => r.id).filter((id) => !keep.has(id))
  if (removed.length) {
    check(await db.from(table).delete().in('id', removed), `delete ${table}`)
  }
}

const writers = {
  profile: async (profile) => {
    check(await getSupabase().from('profile').upsert(profileToRow(profile)), 'upsert profile')
  },
  stats: (list) => syncTable('stats', list.map(mappers.stats.toRow)),
  skills: (list) => syncTable('skills', list.map(mappers.skills.toRow)),
  projects: async (list, fullContent) => {
    await syncTable(
      'projects',
      list.map((p, i) => mappers.projects.toRow(p, i, 'corporate')),
      { column: 'kind', value: 'corporate' },
    )
    await syncProjectDetails(fullContent)
  },
  miniProjects: async (list, fullContent) => {
    await syncTable(
      'projects',
      list.map((p, i) => mappers.projects.toRow(p, i, 'mini')),
      { column: 'kind', value: 'mini' },
    )
    await syncProjectDetails(fullContent)
  },
  experience: (list) => syncTable('experience', list.map(mappers.experience.toRow)),
  techAreas: async (areas) => {
    await syncTable('tech_areas', areas.map(mappers.techAreas.toRow))
    const items = areas.flatMap((area) =>
      (area.items || []).map((item, i) => mappers.techItems.toRow(item, i, area.id)),
    )
    await syncTable('tech_items', items)
  },
}

function extractProjectDetails(content) {
  const details = {}
  for (const p of [...(content.projects || []), ...(content.miniProjects || [])]) {
    if (!p?.id) continue
    const gallery = Array.isArray(p.mediaGallery)
      ? p.mediaGallery
          .filter((m) => m && String(m.url || '').trim())
          .map((m, idx) => ({
            id: m.id || `media-${idx + 1}`,
            type: m.type === 'video' ? 'video' : 'image',
            url: String(m.url).trim(),
            caption: String(m.caption || '').trim(),
          }))
      : []
    const entry = {
      icon: p.icon || '',
      videoUrl: String(p.videoUrl || '').trim(),
      mediaGallery: gallery,
      challenge: p.challenge || '',
      solution: p.solution || '',
      impact: p.impact || '',
      architecture: Array.isArray(p.architecture) ? p.architecture : [],
      metrics: Array.isArray(p.metrics) ? p.metrics : [],
      kpis: p.kpis && typeof p.kpis === 'object' ? p.kpis : undefined,
      ndaProtected: p.ndaProtected !== false,
    }
    const hasKpis = Boolean(
      entry.kpis &&
        Object.values(entry.kpis).some(
          (v) =>
            v &&
            (v.before !== '' && v.before !== undefined && v.before !== null ||
              v.after !== '' && v.after !== undefined && v.after !== null ||
              String(v.value || '').trim() ||
              String(v.beforeNote || '').trim() ||
              String(v.afterNote || '').trim() ||
              String(v.rationale || '').trim()),
        ),
    )
    if (
      entry.icon ||
      entry.videoUrl ||
      entry.mediaGallery.length ||
      entry.challenge ||
      entry.solution ||
      entry.impact ||
      entry.architecture.length ||
      entry.metrics.length ||
      hasKpis ||
      p.ndaProtected === false
    ) {
      details[p.id] = entry
    }
  }
  return details
}

async function syncProjectDetails(content) {
  await writeSetting('projectDetails', extractProjectDetails(content))
}

async function writeSetting(key, value) {
  check(
    await getSupabase()
      .from('site_settings')
      .upsert({ key: settingKeys[key], value, updated_at: new Date().toISOString() }),
    `upsert setting ${key}`,
  )
}

async function persistKeys(content, keys) {
  if (!hasSupabaseWriteAccess()) {
    throw new Error('Supabase write access missing. Add SUPABASE_SECRET_KEY to .env and restart the server.')
  }
  for (const key of keys) {
    if (writers[key]) await writers[key](content[key] || [], content)
    else if (settingKeys[key]) await writeSetting(key, content[key])
  }
}

const CONTENT_CACHE_TTL_MS = 60_000
let cachedContent = null
let cachedAt = 0
let inflightRead = null

export function invalidateContentCache() {
  cachedContent = null
  cachedAt = 0
}

export async function readContent({ bypassCache = false } = {}) {
  if (!isSupabaseConfigured()) return readLocalContent()

  const now = Date.now()
  if (!bypassCache && cachedContent && now - cachedAt < CONTENT_CACHE_TTL_MS) {
    return cachedContent
  }

  if (!bypassCache && inflightRead) {
    return inflightRead
  }

  const run = (async () => {
    const db = getSupabase()
    const byOrder = (table) => db.from(table).select('*').order('sort_order', { ascending: true })

    const [profileRes, settingsRes, statsRes, skillsRes, projectsRes, experienceRes, areasRes, itemsRes] =
      await Promise.all([
        db.from('profile').select('*').eq('id', PROFILE_ID).maybeSingle(),
        db.from('site_settings').select('*'),
        byOrder('stats'),
        byOrder('skills'),
        byOrder('projects'),
        byOrder('experience'),
        byOrder('tech_areas'),
        byOrder('tech_items'),
      ])

    const firstError = [profileRes, settingsRes, statsRes, skillsRes, projectsRes, experienceRes, areasRes, itemsRes].find(
      (r) => r.error,
    )
    if (firstError) {
      console.warn(`[store] Supabase read failed, using local content: ${firstError.error.message}`)
      return cachedContent || readLocalContent()
    }

    if (!profileRes.data) {
      console.warn('[store] Supabase is empty. Run `npm run db:migrate` to upload content. Using local content.')
      return readLocalContent()
    }

    const settings = Object.fromEntries((settingsRes.data || []).map((s) => [s.key, s.value]))
    const projects = projectsRes.data || []
    const areas = (areasRes.data || []).map(mappers.techAreas.fromRow)
    const areaMap = new Map(areas.map((a) => [a.id, a]))
    for (const row of itemsRes.data || []) {
      areaMap.get(row.area_id)?.items.push(mappers.techItems.fromRow(row))
    }

    const projectDetails = settings.project_details || {}
    const attachDetails = (row) => {
      const base = mappers.projects.fromRow(row)
      const extra = projectDetails[base.id]
      return extra ? { ...base, ...extra } : base
    }

    const normalized = normalizeContent({
      profile: profileFromRow(profileRes.data),
      sections: settings.sections,
      homepage: settings.homepage,
      navLinks: settings.nav_links,
      siteIcons: settings.site_icons,
      cvConfig: settings.cv_config,
      stats: (statsRes.data || []).map(mappers.stats.fromRow),
      skills: (skillsRes.data || []).map(mappers.skills.fromRow),
      projects: projects.filter((p) => p.kind === 'corporate').map(attachDetails),
      miniProjects: projects.filter((p) => p.kind === 'mini').map(attachDetails),
      experience: (experienceRes.data || []).map(mappers.experience.fromRow),
      techAreas: areas,
    })

    cachedContent = normalized
    cachedAt = Date.now()
    return normalized
  })()

  if (!bypassCache) {
    inflightRead = run
    try {
      return await run
    } finally {
      inflightRead = null
    }
  }

  return run
}

export async function writeContent(next) {
  const normalized = normalizeContent(next)
  await persistKeys(normalized, [
    'profile',
    'sections',
    'homepage',
    'navLinks',
    'siteIcons',
    'cvConfig',
    'stats',
    'skills',
    'projects',
    'miniProjects',
    'experience',
    'techAreas',
  ])
  cachedContent = normalized
  cachedAt = Date.now()
  return normalized
}

export async function updateContent(patch) {
  const current = await readContent({ bypassCache: true })
  const normalized = normalizeContent({ ...current, ...patch })
  await persistKeys(normalized, Object.keys(patch))
  cachedContent = normalized
  cachedAt = Date.now()
  return normalized
}

export { readLocalContent }
