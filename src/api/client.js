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

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = () => reject(reader.error || new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export const api = {
  getContent: () => request('/api/content'),
  uploadMedia: async (file, folder = 'uploads') =>
    request('/api/uploads', {
      method: 'POST',
      auth: true,
      body: {
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        dataBase64: await fileToBase64(file),
        folder,
      },
    }),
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
  saveTechAreas: (techAreas) => request('/api/tech-areas', { method: 'PUT', body: { techAreas }, auth: true }),
  createTechArea: (payload) => request('/api/tech-areas', { method: 'POST', body: payload, auth: true }),
  updateTechArea: (id, payload) => request(`/api/tech-areas/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteTechArea: (id) => request(`/api/tech-areas/${id}`, { method: 'DELETE', auth: true }),
}
