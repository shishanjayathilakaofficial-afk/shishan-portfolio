const TOKEN_KEY = 'pf-admin-token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = new Error(data.error || 'Request failed')
    error.status = res.status
    throw error
  }
  return data
}

async function uploadMedia(file, folder = 'uploads') {
  const contentType = file.type || 'application/octet-stream'
  const signed = await request('/api/uploads/sign', {
    method: 'POST',
    auth: true,
    body: { fileName: file.name, contentType, size: file.size, folder },
  })
  const { getSupabase } = await import('../lib/supabase')
  const { error } = await getSupabase()
    .storage.from(signed.bucket)
    .uploadToSignedUrl(signed.path, signed.token, file, { contentType, cacheControl: '31536000' })
  if (error) throw new Error(`Upload failed: ${error.message}`)
  return { path: signed.path, url: signed.url }
}

export const api = {
  getContent: ({ fresh = false } = {}) => request(fresh ? '/api/content?fresh=1' : '/api/content'),
  uploadMedia,
  login: (username, password) => request('/api/auth/login', { method: 'POST', body: { username, password } }),
  me: () => request('/api/auth/me', { auth: true }),
  saveContent: (content) => request('/api/content', { method: 'PUT', body: content, auth: true }),
  saveProfile: (profile) => request('/api/content/profile', { method: 'PATCH', body: profile, auth: true }),
  saveSkills: (skills) => request('/api/content/skills', { method: 'PUT', body: { skills }, auth: true }),
  createSkill: (payload) => request('/api/skills', { method: 'POST', body: payload, auth: true }),
  updateSkill: (id, payload) => request(`/api/skills/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteSkill: (id) => request(`/api/skills/${id}`, { method: 'DELETE', auth: true }),
  saveStats: (stats) => request('/api/content/stats', { method: 'PUT', body: { stats }, auth: true }),
  createProject: (payload) => request('/api/projects', { method: 'POST', body: payload, auth: true }),
  updateProject: (id, payload) => request(`/api/projects/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteProject: (id) => request(`/api/projects/${id}`, { method: 'DELETE', auth: true }),
  createMiniProject: (payload) => request('/api/mini-projects', { method: 'POST', body: payload, auth: true }),
  updateMiniProject: (id, payload) =>
    request(`/api/mini-projects/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteMiniProject: (id) => request(`/api/mini-projects/${id}`, { method: 'DELETE', auth: true }),
  createExperience: (payload) => request('/api/experience', { method: 'POST', body: payload, auth: true }),
  updateExperience: (id, payload) =>
    request(`/api/experience/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteExperience: (id) => request(`/api/experience/${id}`, { method: 'DELETE', auth: true }),
  saveSections: (sections) => request('/api/content/sections', { method: 'PUT', body: { sections }, auth: true }),
  saveHomepage: (homepage) => request('/api/content/homepage', { method: 'PUT', body: { homepage }, auth: true }),
  saveSiteIcons: (siteIcons) => request('/api/content/icons', { method: 'PUT', body: { siteIcons }, auth: true }),
  saveCvConfig: (cvConfig) => request('/api/content/cv', { method: 'PUT', body: { cvConfig }, auth: true }),
  saveTechAreas: (techAreas) => request('/api/tech-areas', { method: 'PUT', body: { techAreas }, auth: true }),
  createTechArea: (payload) => request('/api/tech-areas', { method: 'POST', body: payload, auth: true }),
  updateTechArea: (id, payload) => request(`/api/tech-areas/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteTechArea: (id) => request(`/api/tech-areas/${id}`, { method: 'DELETE', auth: true }),
}
