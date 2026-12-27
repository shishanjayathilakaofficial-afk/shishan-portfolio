import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { randomUUID } from 'node:crypto'
import { authMiddleware, signToken, validateLogin } from './auth.js'
import { hasSupabaseWriteAccess, isSupabaseConfigured } from '../src/lib/supabase.js'
import { readContent, updateContent, writeContent } from './store.js'
import { createSignedUpload } from './media.js'

const app = express()

app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', async (_req, res) => {
  res.json({
    ok: true,
    supabase: isSupabaseConfigured(),
    supabaseWrite: hasSupabaseWriteAccess(),
  })
})

app.post('/api/uploads/sign', authMiddleware, async (req, res) => {
  const { fileName, contentType, size, folder } = req.body || {}
  if (!fileName) {
    return res.status(400).json({ error: 'fileName is required' })
  }
  const result = await createSignedUpload({
    fileName: String(fileName),
    contentType: String(contentType || 'application/octet-stream'),
    size: Number(size || 0),
    folder: String(folder || 'uploads'),
  })
  return res.status(201).json(result)
})

app.get('/api/content', async (req, res) => {
  const fresh = req.query.fresh === '1' || req.query.fresh === 'true'
  if (fresh) {
    res.set('Cache-Control', 'no-store')
  } else {
    res.set('Cache-Control', 'public, max-age=15, stale-while-revalidate=120')
  }
  res.json(await readContent({ bypassCache: fresh }))
})

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' })
  }
  const ok = await validateLogin(String(username), String(password))
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }
  const token = signToken()
  return res.json({ token, username: String(username) })
})

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  res.json({ username: req.user.sub, role: req.user.role })
})

app.put('/api/content', authMiddleware, async (req, res) => {
  const body = req.body || {}
  const next = await writeContent(body)
  res.json(next)
})

app.patch('/api/content/profile', authMiddleware, async (req, res) => {
  const current = await readContent()
  const next = await updateContent({ profile: { ...current.profile, ...req.body } })
  res.json(next.profile)
})

app.put('/api/content/skills', authMiddleware, async (req, res) => {
  const skills = Array.isArray(req.body?.skills) ? req.body.skills : []
  const next = await updateContent({ skills })
  res.json(next.skills)
})

app.post('/api/skills', authMiddleware, async (req, res) => {
  const current = await readContent()
  const skills = [...(current.skills || [])]
  const item = {
    id: req.body?.id || randomUUID(),
    name: req.body?.name || 'Skill',
    icon: req.body?.icon || 'zap',
    logoUrl: req.body?.logoUrl || '',
    level: req.body?.level || 'Skilled',
    summary: req.body?.summary || '',
    details: req.body?.details || '',
    projectIds: Array.isArray(req.body?.projectIds) ? req.body.projectIds : [],
    enabled: req.body?.enabled !== false,
    order: Number(req.body?.order ?? skills.length + 1),
  }
  skills.push(item)
  skills.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ skills })
  res.status(201).json(item)
})

app.put('/api/skills/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const skills = [...(current.skills || [])]
  const index = skills.findIndex((p) => p.id === req.params.id)
  if (index < 0) return res.status(404).json({ error: 'Skill not found' })
  skills[index] = {
    ...skills[index],
    ...req.body,
    id: skills[index].id,
    projectIds: Array.isArray(req.body?.projectIds) ? req.body.projectIds : skills[index].projectIds || [],
  }
  skills.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ skills })
  res.json(skills[index])
})

app.delete('/api/skills/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const skills = (current.skills || []).filter((p) => p.id !== req.params.id)
  await updateContent({ skills })
  res.json({ ok: true })
})

app.get('/api/mini-projects', async (_req, res) => {
  const { miniProjects } = await readContent()
  res.json(miniProjects || [])
})

app.post('/api/mini-projects', authMiddleware, async (req, res) => {
  const current = await readContent()
  const miniProjects = [...(current.miniProjects || [])]
  const item = {
    id: req.body?.id || randomUUID(),
    title: req.body?.title || 'Untitled mini project',
    category: req.body?.category || 'Mini',
    description: req.body?.description || '',
    icon: req.body?.icon || '',
    imageUrl: req.body?.imageUrl || '',
    videoUrl: req.body?.videoUrl || '',
    mediaGallery: Array.isArray(req.body?.mediaGallery) ? req.body.mediaGallery : [],
    link: req.body?.link || '',
    challenge: req.body?.challenge || '',
    solution: req.body?.solution || '',
    impact: req.body?.impact || '',
    architecture: Array.isArray(req.body?.architecture) ? req.body.architecture : [],
    metrics: Array.isArray(req.body?.metrics) ? req.body.metrics : [],
    kpis: req.body?.kpis && typeof req.body.kpis === 'object' ? req.body.kpis : undefined,
    ndaProtected: req.body?.ndaProtected === true,
    featured: req.body?.featured !== false,
    enabled: req.body?.enabled !== false,
    order: Number(req.body?.order ?? miniProjects.length + 1),
  }
  miniProjects.push(item)
  miniProjects.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ miniProjects })
  res.status(201).json(item)
})

app.put('/api/mini-projects/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const miniProjects = [...(current.miniProjects || [])]
  const index = miniProjects.findIndex((p) => p.id === req.params.id)
  if (index < 0) return res.status(404).json({ error: 'Mini project not found' })
  miniProjects[index] = { ...miniProjects[index], ...req.body, id: miniProjects[index].id }
  miniProjects.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ miniProjects })
  res.json(miniProjects[index])
})

app.delete('/api/mini-projects/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const miniProjects = (current.miniProjects || []).filter((p) => p.id !== req.params.id)
  await updateContent({ miniProjects })
  res.json({ ok: true })
})

app.put('/api/content/stats', authMiddleware, async (req, res) => {
  const stats = Array.isArray(req.body?.stats) ? req.body.stats : []
  const next = await updateContent({ stats })
  res.json(next.stats)
})

app.put('/api/content/nav', authMiddleware, async (req, res) => {
  const navLinks = Array.isArray(req.body?.navLinks) ? req.body.navLinks : []
  const next = await updateContent({ navLinks })
  res.json(next.navLinks)
})

app.put('/api/content/sections', authMiddleware, async (req, res) => {
  const current = await readContent()
  const sections = { ...current.sections, ...(req.body?.sections || req.body || {}) }
  const next = await updateContent({ sections })
  res.json(next.sections)
})

app.put('/api/content/homepage', authMiddleware, async (req, res) => {
  const current = await readContent()
  const homepage = { ...current.homepage, ...(req.body?.homepage || req.body || {}) }
  const next = await updateContent({ homepage })
  res.json(next.homepage)
})

app.put('/api/content/icons', authMiddleware, async (req, res) => {
  const current = await readContent()
  const siteIcons = { ...current.siteIcons, ...(req.body?.siteIcons || req.body || {}) }
  const next = await updateContent({ siteIcons })
  res.json(next.siteIcons)
})

app.put('/api/content/cv', authMiddleware, async (req, res) => {
  const current = await readContent()
  const incoming = req.body?.cvConfig || req.body || {}
  const cvConfig = { ...(current.cvConfig || {}), ...incoming }
  const next = await updateContent({ cvConfig })
  res.json(next.cvConfig)
})

app.put('/api/tech-areas', authMiddleware, async (req, res) => {
  const techAreas = Array.isArray(req.body?.techAreas) ? req.body.techAreas : []
  const next = await updateContent({ techAreas })
  res.json(next.techAreas)
})

app.post('/api/tech-areas', authMiddleware, async (req, res) => {
  const current = await readContent()
  const techAreas = [...(current.techAreas || [])]
  const item = {
    id: req.body?.id || randomUUID(),
    title: req.body?.title || 'Technology area',
    description: req.body?.description || '',
    icon: req.body?.icon || 'grid',
    imageUrl: req.body?.imageUrl || '',
    logoUrl: req.body?.logoUrl || '',
    projectIds: Array.isArray(req.body?.projectIds) ? req.body.projectIds : [],
    enabled: req.body?.enabled !== false,
    order: Number(req.body?.order ?? techAreas.length + 1),
    items: Array.isArray(req.body?.items) ? req.body.items : [],
  }
  techAreas.push(item)
  techAreas.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ techAreas })
  res.status(201).json(item)
})

app.put('/api/tech-areas/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const techAreas = [...(current.techAreas || [])]
  const index = techAreas.findIndex((p) => p.id === req.params.id)
  if (index < 0) return res.status(404).json({ error: 'Tech area not found' })
  techAreas[index] = {
    ...techAreas[index],
    ...req.body,
    id: techAreas[index].id,
    projectIds: Array.isArray(req.body?.projectIds) ? req.body.projectIds : techAreas[index].projectIds || [],
    items: Array.isArray(req.body?.items) ? req.body.items : techAreas[index].items || [],
  }
  techAreas.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ techAreas })
  res.json(techAreas[index])
})

app.delete('/api/tech-areas/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const techAreas = (current.techAreas || []).filter((p) => p.id !== req.params.id)
  await updateContent({ techAreas })
  res.json({ ok: true })
})

app.get('/api/projects', async (_req, res) => {
  const { projects } = await readContent()
  res.json(projects || [])
})

app.post('/api/projects', authMiddleware, async (req, res) => {
  const current = await readContent()
  const projects = [...(current.projects || [])]
  const item = {
    id: req.body?.id || randomUUID(),
    title: req.body?.title || 'Untitled project',
    category: req.body?.category || 'General',
    description: req.body?.description || '',
    icon: req.body?.icon || '',
    imageUrl: req.body?.imageUrl || '',
    videoUrl: req.body?.videoUrl || '',
    mediaGallery: Array.isArray(req.body?.mediaGallery) ? req.body.mediaGallery : [],
    link: req.body?.link || '',
    challenge: req.body?.challenge || '',
    solution: req.body?.solution || '',
    impact: req.body?.impact || '',
    architecture: Array.isArray(req.body?.architecture) ? req.body.architecture : [],
    metrics: Array.isArray(req.body?.metrics) ? req.body.metrics : [],
    kpis: req.body?.kpis && typeof req.body.kpis === 'object' ? req.body.kpis : undefined,
    ndaProtected: req.body?.ndaProtected !== false,
    featured: req.body?.featured !== false,
    enabled: req.body?.enabled !== false,
    order: Number(req.body?.order ?? projects.length + 1),
  }
  projects.push(item)
  projects.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ projects })
  res.status(201).json(item)
})

app.put('/api/projects/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const projects = [...(current.projects || [])]
  const index = projects.findIndex((p) => p.id === req.params.id)
  if (index < 0) return res.status(404).json({ error: 'Project not found' })
  projects[index] = { ...projects[index], ...req.body, id: projects[index].id }
  projects.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ projects })
  res.json(projects[index])
})

app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const projects = (current.projects || []).filter((p) => p.id !== req.params.id)
  await updateContent({ projects })
  res.json({ ok: true })
})

app.get('/api/experience', async (_req, res) => {
  const { experience } = await readContent()
  res.json(experience || [])
})

app.post('/api/experience', authMiddleware, async (req, res) => {
  const current = await readContent()
  const experience = [...(current.experience || [])]
  const item = {
    id: req.body?.id || randomUUID(),
    company: req.body?.company || 'Company',
    companyLogoUrl: req.body?.companyLogoUrl || '',
    companyUrl: req.body?.companyUrl || '',
    role: req.body?.role || 'Role',
    employmentType: req.body?.employmentType || '',
    location: req.body?.location || '',
    workMode: req.body?.workMode || '',
    startDate: req.body?.startDate || '',
    endDate: req.body?.endDate || 'Present',
    description: req.body?.description || '',
    highlights: Array.isArray(req.body?.highlights) ? req.body.highlights : [],
    enabled: req.body?.enabled !== false,
    order: Number(req.body?.order ?? experience.length + 1),
  }
  experience.push(item)
  experience.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ experience })
  res.status(201).json(item)
})

app.put('/api/experience/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const experience = [...(current.experience || [])]
  const index = experience.findIndex((p) => p.id === req.params.id)
  if (index < 0) return res.status(404).json({ error: 'Experience not found' })
  experience[index] = {
    ...experience[index],
    ...req.body,
    id: experience[index].id,
    highlights: Array.isArray(req.body?.highlights)
      ? req.body.highlights
      : experience[index].highlights || [],
  }
  experience.sort((a, b) => (a.order || 0) - (b.order || 0))
  await updateContent({ experience })
  res.json(experience[index])
})

app.delete('/api/experience/:id', authMiddleware, async (req, res) => {
  const current = await readContent()
  const experience = (current.experience || []).filter((p) => p.id !== req.params.id)
  await updateContent({ experience })
  res.json({ ok: true })
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: err.message || 'Server error' })
})

export default app
