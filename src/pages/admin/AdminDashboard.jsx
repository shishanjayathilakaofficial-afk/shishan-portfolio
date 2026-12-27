import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, clearToken } from '../../api/client'
import Backdrop from '../../components/Backdrop'
import Icon from '../../components/Icon'
import IosSpinner from '../../components/IosSpinner'
import { useContent } from '../../context/ContentContext'
import { getProjectMediaSummary } from '../../lib/media'
import { computeKpiResult, getProjectKpis } from '../../lib/projectKpis'
import { resolveStatItem } from '../../lib/stats'
import AdminCv from './AdminCv'
import AdminHomepage from './AdminHomepage'
import AdminIcons from './AdminIcons'
import AdminTechAreas from './AdminTechAreas'
import AdminVisibility from './AdminVisibility'
import IconPicker from './IconPicker'
import ImageField from './ImageField'
import ProjectMediaEditor from './ProjectMediaEditor'
import ProjectPicker from './ProjectPicker'

const tabs = [
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'homepage', label: 'Home Page', icon: 'home' },
  { id: 'projects', label: 'Corporate', icon: 'factory' },
  { id: 'mini', label: 'Mini Projects', icon: 'grid' },
  { id: 'experience', label: 'Experience', icon: 'calendar' },
  { id: 'skills', label: 'Skills', icon: 'zap' },
  { id: 'tech', label: 'Technologies', icon: 'cpu' },
  { id: 'icons', label: 'Icons', icon: 'settings' },
  { id: 'cv', label: 'ATS CV', icon: 'file-text' },
  { id: 'visibility', label: 'Visibility', icon: 'toggle' },
  { id: 'stats', label: 'Stats', icon: 'chart-bar' },
]

const emptyKpiSlot = (unit = '', lowerIsBetter = false) => ({
  before: '',
  after: '',
  unit,
  lowerIsBetter,
  beforeNote: '',
  afterNote: '',
  rationale: '',
  value: '',
})

const emptyKpis = {
  productivity: emptyKpiSlot('units/min', false),
  quality: emptyKpiSlot('% FPY', false),
  cost: emptyKpiSlot('LKR / month', true),
}

const emptyProject = {
  title: '',
  category: '',
  description: '',
  icon: '',
  imageUrl: '',
  videoUrl: '',
  mediaGallery: [],
  link: '',
  architecture: '',
  metrics: '',
  challenge: '',
  solution: '',
  impact: '',
  kpis: emptyKpis,
  ndaProtected: true,
  featured: true,
  enabled: true,
  order: 1,
}

function normalizeKpisForm(kpis) {
  const norm = (slot, fallbackUnit, fallbackLower) => ({
    before: slot?.before ?? '',
    after: slot?.after ?? '',
    unit: slot?.unit || fallbackUnit,
    lowerIsBetter: typeof slot?.lowerIsBetter === 'boolean' ? slot.lowerIsBetter : fallbackLower,
    beforeNote: slot?.beforeNote || '',
    afterNote: slot?.afterNote || '',
    rationale: slot?.rationale || '',
    value: slot?.value || '',
  })
  return {
    productivity: norm(kpis?.productivity, 'units/min', false),
    quality: norm(kpis?.quality, '% FPY', false),
    cost: norm(kpis?.cost, 'LKR / month', true),
  }
}

function prefillKpisForEdit(item) {
  const resolved = getProjectKpis(item)
  const map = {}
  for (const k of resolved) {
    map[k.key] = {
      before: k.before ?? '',
      after: k.after ?? '',
      unit: k.unit || '',
      lowerIsBetter: Boolean(k.lowerIsBetter),
      beforeNote: k.beforeNote || '',
      afterNote: k.afterNote || '',
      rationale: k.rationale || '',
      value: k.value || '',
    }
  }
  return normalizeKpisForm({ ...map, ...(item?.kpis || {}) })
}

function serializeKpisForSave(kpis) {
  const norm = normalizeKpisForm(kpis)
  const parseNum = (v) => {
    if (v === '' || v === null || v === undefined) return ''
    const n = Number(String(v).replace(/,/g, '').trim())
    return Number.isFinite(n) ? n : ''
  }
  const out = {}
  for (const key of ['productivity', 'quality', 'cost']) {
    const slot = norm[key]
    out[key] = {
      before: parseNum(slot.before),
      after: parseNum(slot.after),
      unit: String(slot.unit || '').trim(),
      lowerIsBetter: key === 'cost' ? true : Boolean(slot.lowerIsBetter),
      beforeNote: String(slot.beforeNote || '').trim(),
      afterNote: String(slot.afterNote || '').trim(),
      rationale: String(slot.rationale || '').trim(),
    }
  }
  return out
}

function splitCsv(value) {
  if (Array.isArray(value)) return value.filter(Boolean)
  return String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

const emptyExperience = {
  company: '',
  companyLogoUrl: '',
  companyUrl: '',
  role: '',
  employmentType: 'Full-time',
  location: '',
  workMode: 'On-site',
  startDate: '',
  endDate: 'Present',
  description: '',
  highlights: '',
  enabled: true,
  order: 1,
}

const emptySkill = {
  name: '',
  icon: 'zap',
  logoUrl: '',
  level: 'Skilled',
  summary: '',
  details: '',
  projectIds: [],
  enabled: true,
  order: 1,
}

function ProjectEditor({
  title,
  form,
  setForm,
  editingId,
  onCancel,
  onSave,
  busy,
  list,
  onEdit,
  onToggleVisibility,
  onDelete,
  listTitle,
}) {
  return (
    <div className="adm-stack">
      <h2>{editingId ? `Edit ${title}` : `Add ${title}`}</h2>
      <div className="adm-grid">
        <label className="adm-field">
          <span>Title</span>
          <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
        </label>
        <label className="adm-field">
          <span>Category</span>
          <input value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
        </label>
        <IconPicker
          label="Project icon"
          value={form.icon}
          fallback={title.includes('mini') ? 'cpu' : 'factory'}
          onChange={(icon) => setForm((p) => ({ ...p, icon }))}
        />
        <label className="adm-field">
          <span>Link</span>
          <input value={form.link} onChange={(e) => setForm((p) => ({ ...p, link: e.target.value }))} />
        </label>
        <label className="adm-field">
          <span>Order</span>
          <input
            type="number"
            value={form.order}
            onChange={(e) => setForm((p) => ({ ...p, order: Number(e.target.value) }))}
          />
        </label>
      </div>
      <ProjectMediaEditor
        imageUrl={form.imageUrl}
        videoUrl={form.videoUrl}
        mediaGallery={form.mediaGallery}
        folder={title.includes('mini') ? 'mini-projects' : 'projects'}
        onChangeImage={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
        onChangeVideo={(url) => setForm((p) => ({ ...p, videoUrl: url }))}
        onChangeGallery={(mediaGallery) => setForm((p) => ({ ...p, mediaGallery }))}
      />
      <label className="adm-field">
        <span>Description</span>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        />
      </label>
      <div className="adm-grid">
        <label className="adm-field">
          <span>Architecture pipeline (comma separated)</span>
          <input
            value={form.architecture}
            onChange={(e) => setForm((p) => ({ ...p, architecture: e.target.value }))}
            placeholder="Vision Cam, Edge Inference, PLC Reject, SCADA HMI"
          />
        </label>
        <label className="adm-field">
          <span>Key engineering metrics (comma separated)</span>
          <input
            value={form.metrics}
            onChange={(e) => setForm((p) => ({ ...p, metrics: e.target.value }))}
            placeholder="Sub-50ms handshake, 24/7 line availability, Zero false stops"
          />
        </label>
      </div>
      <label className="adm-field">
        <span>Engineering Challenge (case study)</span>
        <textarea
          rows={2}
          value={form.challenge}
          onChange={(e) => setForm((p) => ({ ...p, challenge: e.target.value }))}
          placeholder="What industrial problem, reliability constraint, or bottleneck had to be solved?"
        />
      </label>
      <label className="adm-field">
        <span>Architecture & Implementation (case study)</span>
        <textarea
          rows={2}
          value={form.solution}
          onChange={(e) => setForm((p) => ({ ...p, solution: e.target.value }))}
          placeholder="Protocols, PLC/SCADA interfaces, edge software, safety interlocks, and verification approach..."
        />
      </label>
      <label className="adm-field">
        <span>Operational Impact (case study)</span>
        <textarea
          rows={2}
          value={form.impact}
          onChange={(e) => setForm((p) => ({ ...p, impact: e.target.value }))}
          placeholder="Measurable improvements for operators, maintenance, quality, or uptime..."
        />
      </label>
      <div className="adm-kpi-editor">
        <h3>Impact KPIs (Before → Now · Auto % & LKR)</h3>
        <p className="adm-hint">
          Enter <strong>Before</strong> and <strong>Now</strong> figures plus how it ran before vs. now. Productivity
          &amp; Quality automatically calculate <strong>% improvement</strong>, and Cost automatically calculates{' '}
          <strong>LKR saved</strong>.
        </p>
        {[
          { key: 'productivity', label: 'Productivity Improvement (%)', unitPh: 'units/min or min/setup', isCost: false },
          { key: 'quality', label: 'Quality Improvement (%)', unitPh: '% FPY or defects/1k', isCost: false },
          { key: 'cost', label: 'Cost Savings (LKR)', unitPh: 'LKR / month or LKR / year', isCost: true },
        ].map(({ key, label, unitPh, isCost }) => {
          const kpisObj = normalizeKpisForm(form.kpis)
          const entry = kpisObj[key]
          const preview = computeKpiResult(key, entry)
          const updateKpi = (field, val) =>
            setForm((p) => {
              const cur = normalizeKpisForm(p.kpis)
              return {
                ...p,
                kpis: {
                  ...cur,
                  [key]: { ...cur[key], [field]: val },
                },
              }
            })
          return (
            <div key={key} className="adm-kpi-card">
              <div className="adm-kpi-card__head">
                <strong>{label}</strong>
                {preview.hasComparison ? (
                  <span className="adm-kpi-card__preview">
                    Auto: {preview.heroValue} ({preview.subBadge})
                  </span>
                ) : (
                  <span className="adm-hint">Enter Before &amp; Now numbers to auto-calculate</span>
                )}
              </div>
              <div className="adm-kpi-card__nums">
                <label className="adm-field">
                  <span>{isCost ? 'Before (LKR)' : 'Before (number)'}</span>
                  <input
                    type="number"
                    step="any"
                    value={entry.before}
                    placeholder={isCost ? '485000' : '120'}
                    onChange={(e) => updateKpi('before', e.target.value)}
                  />
                </label>
                <label className="adm-field">
                  <span>{isCost ? 'Now (LKR)' : 'Now (number)'}</span>
                  <input
                    type="number"
                    step="any"
                    value={entry.after}
                    placeholder={isCost ? '378000' : '149'}
                    onChange={(e) => updateKpi('after', e.target.value)}
                  />
                </label>
                <label className="adm-field">
                  <span>Unit / Period</span>
                  <input
                    value={entry.unit}
                    placeholder={unitPh}
                    onChange={(e) => updateKpi('unit', e.target.value)}
                  />
                </label>
              </div>
              {!isCost ? (
                <label className="adm-check">
                  <input
                    type="checkbox"
                    checked={Boolean(entry.lowerIsBetter)}
                    onChange={(e) => updateKpi('lowerIsBetter', e.target.checked)}
                  />
                  Lower number is better (e.g., setup time, fault minutes, defect count)
                </label>
              ) : null}
              <div className="adm-grid">
                <label className="adm-field">
                  <span>Before — How it was going</span>
                  <textarea
                    rows={2}
                    value={entry.beforeNote}
                    placeholder="Describe the previous workflow or pain point..."
                    onChange={(e) => updateKpi('beforeNote', e.target.value)}
                  />
                </label>
                <label className="adm-field">
                  <span>Now — How it&apos;s going</span>
                  <textarea
                    rows={2}
                    value={entry.afterNote}
                    placeholder="Describe the improved automated state..."
                    onChange={(e) => updateKpi('afterNote', e.target.value)}
                  />
                </label>
              </div>
              <label className="adm-field">
                <span>Rationalization summary (optional)</span>
                <input
                  value={entry.rationale}
                  placeholder="Short engineering justification for the improvement..."
                  onChange={(e) => updateKpi('rationale', e.target.value)}
                />
              </label>
            </div>
          )
        })}
      </div>
      <label className="adm-check">
        <input
          type="checkbox"
          checked={form.ndaProtected !== false}
          onChange={(e) => setForm((p) => ({ ...p, ndaProtected: e.target.checked }))}
        />
        NDA-Safe Industrial Delivery badge (recommended for corporate projects)
      </label>
      <label className="adm-check">
        <input
          type="checkbox"
          checked={form.featured}
          onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
        />
        Featured on homepage
      </label>
      <label className="adm-check">
        <input
          type="checkbox"
          checked={form.enabled !== false}
          onChange={(e) => setForm((p) => ({ ...p, enabled: e.target.checked }))}
        />
        Enabled (visible on site)
      </label>
      <div className="adm-actions">
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
          disabled={busy || !form.title.trim()}
          onClick={onSave}
        >
          {editingId ? `Update ${title}` : `Add ${title}`}
        </button>
        {editingId ? (
          <button type="button" className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>

      <h3>{listTitle}</h3>
      <div className="adm-list">
        {(list || []).map((item) => {
          const isHidden = item.enabled === false
          const itemKpis = getProjectKpis(item)
          const mediaInfo = getProjectMediaSummary(item)
          return (
            <article key={item.id} className="adm-list__item">
              <div className="adm-list__lead">
                <span className="adm-icon-field__preview">
                  <Icon name={item.icon || (title.includes('mini') ? 'cpu' : 'factory')} className="ic" />
                </span>
                <div>
                  <strong>
                    {item.title} {isHidden ? '(Hidden)' : ''}
                  </strong>
                  <p>
                    {item.category} · order {item.order}
                    {mediaInfo.photos ? ` · ${mediaInfo.photos} photo${mediaInfo.photos === 1 ? '' : 's'}` : ''}
                    {mediaInfo.videos ? ` · ${mediaInfo.videos} video${mediaInfo.videos === 1 ? '' : 's'}` : ''}
                  </p>
                  {itemKpis.length ? (
                    <div className="adm-list__kpis">
                      {itemKpis.map((k) => (
                        <span key={k.key} className={`adm-list__kpi pf-kpi-pill--${k.key}`}>
                          <Icon name={k.icon} className="ic" />
                          <span>
                            {k.shortLabel}: <strong>{k.cardValue}</strong>
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="adm-actions">
                <button
                  type="button"
                  className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
                  disabled={busy}
                  onClick={() => onToggleVisibility(item)}
                  aria-label={isHidden ? 'Unhide' : 'Hide'}
                  title={isHidden ? 'Unhide on site' : 'Hide from site'}
                >
                  {isHidden ? 'Unhide' : 'Hide'}
                </button>
                <button type="button" className="lg-toolbar__btn" onClick={() => onEdit(item)} aria-label="Edit">
                  <Icon name="compose" />
                </button>
                <button type="button" className="lg-toolbar__btn" onClick={() => onDelete(item.id)} aria-label="Delete">
                  <Icon name="trash" />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { content, refresh, projects, miniProjects, experience, skills, stats, profile } = useContent()
  const [tab, setTab] = useState('projects')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [profileForm, setProfileForm] = useState(profile)
  const [statsForm, setStatsForm] = useState(stats || [])
  const [projectForm, setProjectForm] = useState(emptyProject)
  const [editingProjectId, setEditingProjectId] = useState(null)
  const [miniForm, setMiniForm] = useState(emptyProject)
  const [editingMiniId, setEditingMiniId] = useState(null)
  const [experienceForm, setExperienceForm] = useState(emptyExperience)
  const [editingExperienceId, setEditingExperienceId] = useState(null)
  const [skillForm, setSkillForm] = useState(emptySkill)
  const [editingSkillId, setEditingSkillId] = useState(null)

  useEffect(() => {
    setProfileForm(profile)
    setStatsForm(stats || [])
  }, [profile, stats])

  function flash(ok, text) {
    setError(ok ? '' : text)
    setMessage(ok ? text : '')
  }

  async function run(action, successText) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await action()
      await refresh({ fresh: true })
      flash(true, successText)
    } catch (err) {
      flash(false, err.message || 'Action failed')
    } finally {
      setBusy(false)
    }
  }

  function logout() {
    clearToken()
    window.location.href = '/admin/login'
  }

  function startEditProject(item) {
    setEditingProjectId(item.id)
    setProjectForm({
      title: item.title || '',
      category: item.category || '',
      description: item.description || '',
      icon: item.icon || '',
      imageUrl: item.imageUrl || '',
      videoUrl: item.videoUrl || '',
      mediaGallery: Array.isArray(item.mediaGallery) ? item.mediaGallery : [],
      link: item.link || '',
      architecture: (item.architecture || []).join(', '),
      metrics: (item.metrics || []).join(', '),
      challenge: item.challenge || '',
      solution: item.solution || '',
      impact: item.impact || '',
      kpis: prefillKpisForEdit(item),
      ndaProtected: item.ndaProtected !== false,
      featured: item.featured !== false,
      enabled: item.enabled !== false,
      order: item.order || 1,
    })
    setTab('projects')
  }

  function startEditMini(item) {
    setEditingMiniId(item.id)
    setMiniForm({
      title: item.title || '',
      category: item.category || '',
      description: item.description || '',
      icon: item.icon || '',
      imageUrl: item.imageUrl || '',
      videoUrl: item.videoUrl || '',
      mediaGallery: Array.isArray(item.mediaGallery) ? item.mediaGallery : [],
      link: item.link || '',
      architecture: (item.architecture || []).join(', '),
      metrics: (item.metrics || []).join(', '),
      challenge: item.challenge || '',
      solution: item.solution || '',
      impact: item.impact || '',
      kpis: prefillKpisForEdit(item),
      ndaProtected: item.ndaProtected === true,
      featured: item.featured !== false,
      enabled: item.enabled !== false,
      order: item.order || 1,
    })
    setTab('mini')
  }

  function startEditExperience(item) {
    setEditingExperienceId(item.id)
    setExperienceForm({
      company: item.company || '',
      companyLogoUrl: item.companyLogoUrl || '',
      companyUrl: item.companyUrl || '',
      role: item.role || '',
      employmentType: item.employmentType || '',
      location: item.location || '',
      workMode: item.workMode || '',
      startDate: item.startDate || '',
      endDate: item.endDate || 'Present',
      description: item.description || '',
      highlights: (item.highlights || []).join(', '),
      enabled: item.enabled !== false,
      order: item.order || 1,
    })
    setTab('experience')
  }

  function startEditSkill(item) {
    setEditingSkillId(item.id)
    setSkillForm({
      name: item.name || '',
      icon: item.icon || 'zap',
      logoUrl: item.logoUrl || '',
      level: item.level || 'Skilled',
      summary: item.summary || '',
      details: item.details || '',
      projectIds: Array.isArray(item.projectIds) ? item.projectIds : [],
      enabled: item.enabled !== false,
      order: item.order || 1,
    })
    setTab('skills')
  }

  return (
    <div className="pf-app adm-app">
      <Backdrop />
      {busy ? (
        <div className="pf-sync-pill pf-sync-pill--admin" role="status" aria-live="polite">
          <IosSpinner size="xs" />
          <span>Saving changes…</span>
        </div>
      ) : null}
      <header className="pf-nav-wrap">
        <nav className="lg lg--capsule pf-nav adm-nav">
          <div className="pf-brand">
            <span className="pf-brand__dot" />
            <span className="pf-brand__name">Admin · {profile.name}</span>
          </div>
          <div className="pf-nav__actions">
            <Link to="/" className="lg-toolbar__btn" aria-label="View site" title="View site">
              <Icon name="home" />
            </Link>
            <button type="button" className="lg-toolbar__btn" onClick={logout} aria-label="Logout">
              <Icon name="logout" />
            </button>
          </div>
        </nav>
      </header>

      <main className="adm-main">
        <aside className="lg lg--card adm-side">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`adm-side__btn ${tab === item.id ? 'is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <Icon name={item.icon} className="ic" />
              {item.label}
            </button>
          ))}
        </aside>

        <section className="lg lg--card adm-panel">
          {(message || error) && <p className={error ? 'adm-error' : 'adm-success'}>{error || message}</p>}

          {tab === 'profile' && (
            <div className="adm-stack">
              <h2>Site profile</h2>
              <div className="adm-grid">
                {[
                  ['name', 'Name'],
                  ['role', 'Role'],
                  ['monogram', 'Monogram'],
                  ['badge', 'Portrait badge'],
                  ['location', 'Location'],
                  ['company', 'Company'],
                  ['companyRole', 'Company role'],
                  ['experienceYears', 'Years'],
                  ['email', 'Email link'],
                  ['github', 'GitHub'],
                  ['contactHeadline', 'Contact headline'],
                ].map(([key, label]) => (
                  <label key={key} className="adm-field">
                    <span>{label}</span>
                    <input
                      value={profileForm?.[key] ?? ''}
                      onChange={(e) => setProfileForm((p) => ({ ...p, [key]: e.target.value }))}
                    />
                  </label>
                ))}
              </div>
              <div className="adm-grid">
                <ImageField
                  label="Portrait photo"
                  folder="profile"
                  value={profileForm?.photoUrl}
                  onChange={(url) => setProfileForm((p) => ({ ...p, photoUrl: url }))}
                />
                <ImageField
                  label="Backdrop image"
                  folder="profile"
                  value={profileForm?.backdropUrl}
                  onChange={(url) => setProfileForm((p) => ({ ...p, backdropUrl: url }))}
                />
                <ImageField
                  label="CV (PDF)"
                  folder="files"
                  accept="application/pdf"
                  value={profileForm?.cvUrl}
                  onChange={(url) => setProfileForm((p) => ({ ...p, cvUrl: url }))}
                />
              </div>
              <label className="adm-field">
                <span>Bio</span>
                <textarea
                  rows={3}
                  value={profileForm?.bio || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                />
              </label>
              <label className="adm-field">
                <span>About text</span>
                <textarea
                  rows={3}
                  value={profileForm?.aboutText || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, aboutText: e.target.value }))}
                />
              </label>
              <label className="adm-field">
                <span>Contact text</span>
                <textarea
                  rows={2}
                  value={profileForm?.contactText || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, contactText: e.target.value }))}
                />
              </label>
              <label className="adm-check">
                <input
                  type="checkbox"
                  checked={!!profileForm?.available}
                  onChange={(e) => setProfileForm((p) => ({ ...p, available: e.target.checked }))}
                />
                Available for opportunities
              </label>
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
                disabled={busy}
                onClick={() => run(() => api.saveProfile(profileForm), 'Profile saved')}
              >
                Save profile
              </button>
            </div>
          )}

          {tab === 'projects' && (
            <ProjectEditor
              title="corporate project"
              form={projectForm}
              setForm={setProjectForm}
              editingId={editingProjectId}
              busy={busy}
              list={projects}
              listTitle="Corporate projects"
              onEdit={startEditProject}
              onToggleVisibility={(item) => {
                const nextEnabled = item.enabled === false
                return run(async () => {
                  await api.updateProject(item.id, { ...item, enabled: nextEnabled })
                  if (editingProjectId === item.id) {
                    setProjectForm((p) => ({ ...p, enabled: nextEnabled }))
                  }
                }, nextEnabled ? 'Corporate project unhidden' : 'Corporate project hidden')
              }}
              onCancel={() => {
                setEditingProjectId(null)
                setProjectForm(emptyProject)
              }}
              onDelete={(id) => run(() => api.deleteProject(id), 'Corporate project deleted')}
              onSave={() =>
                run(async () => {
                  const payload = {
                    ...projectForm,
                    architecture: splitCsv(projectForm.architecture),
                    metrics: splitCsv(projectForm.metrics),
                    kpis: serializeKpisForSave(projectForm.kpis),
                  }
                  if (editingProjectId) {
                    await api.updateProject(editingProjectId, payload)
                    setEditingProjectId(null)
                  } else {
                    await api.createProject(payload)
                  }
                  setProjectForm(emptyProject)
                }, editingProjectId ? 'Corporate project updated' : 'Corporate project added')
              }
            />
          )}

          {tab === 'mini' && (
            <ProjectEditor
              title="mini project"
              form={miniForm}
              setForm={setMiniForm}
              editingId={editingMiniId}
              busy={busy}
              list={miniProjects}
              listTitle="Mini projects"
              onEdit={startEditMini}
              onToggleVisibility={(item) => {
                const nextEnabled = item.enabled === false
                return run(async () => {
                  await api.updateMiniProject(item.id, { ...item, enabled: nextEnabled })
                  if (editingMiniId === item.id) {
                    setMiniForm((p) => ({ ...p, enabled: nextEnabled }))
                  }
                }, nextEnabled ? 'Mini project unhidden' : 'Mini project hidden')
              }}
              onCancel={() => {
                setEditingMiniId(null)
                setMiniForm(emptyProject)
              }}
              onDelete={(id) => run(() => api.deleteMiniProject(id), 'Mini project deleted')}
              onSave={() =>
                run(async () => {
                  const payload = {
                    ...miniForm,
                    architecture: splitCsv(miniForm.architecture),
                    metrics: splitCsv(miniForm.metrics),
                    kpis: serializeKpisForSave(miniForm.kpis),
                  }
                  if (editingMiniId) {
                    await api.updateMiniProject(editingMiniId, payload)
                    setEditingMiniId(null)
                  } else {
                    await api.createMiniProject(payload)
                  }
                  setMiniForm(emptyProject)
                }, editingMiniId ? 'Mini project updated' : 'Mini project added')
              }
            />
          )}

          {tab === 'experience' && (
            <div className="adm-stack">
              <h2>{editingExperienceId ? 'Edit experience' : 'Add experience'}</h2>
              <p className="adm-hint">
                Add career roles and company history. Using the same Company name automatically groups multiple roles
                under one company timeline with total tenure.
              </p>
              <div className="adm-grid">
                <label className="adm-field">
                  <span>Role / Title</span>
                  <input
                    value={experienceForm.role}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, role: e.target.value }))}
                    placeholder="Automation & IoT Engineer"
                  />
                </label>
                <label className="adm-field">
                  <span>Company</span>
                  <input
                    value={experienceForm.company}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, company: e.target.value }))}
                    placeholder="Hemas Consumer Brands"
                  />
                </label>
                <ImageField
                  label="Company logo"
                  folder="companies"
                  value={experienceForm.companyLogoUrl}
                  onChange={(url) => setExperienceForm((p) => ({ ...p, companyLogoUrl: url }))}
                />
                <label className="adm-field">
                  <span>Company website URL (optional)</span>
                  <input
                    value={experienceForm.companyUrl}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, companyUrl: e.target.value }))}
                    placeholder="https://company.com"
                  />
                </label>
                <label className="adm-field">
                  <span>Employment type</span>
                  <select
                    value={experienceForm.employmentType}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, employmentType: e.target.value }))}
                  >
                    <option value="">None</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Self-employed">Self-employed</option>
                  </select>
                </label>
                <label className="adm-field">
                  <span>Work mode</span>
                  <select
                    value={experienceForm.workMode}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, workMode: e.target.value }))}
                  >
                    <option value="">None</option>
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </label>
                <label className="adm-field">
                  <span>Location</span>
                  <input
                    value={experienceForm.location}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, location: e.target.value }))}
                    placeholder="Colombo, Sri Lanka"
                  />
                </label>
                <label className="adm-field">
                  <span>Start date</span>
                  <input
                    value={experienceForm.startDate}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, startDate: e.target.value }))}
                    placeholder="Jan 2024"
                  />
                </label>
                <label className="adm-field">
                  <span>End date</span>
                  <input
                    value={experienceForm.endDate}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, endDate: e.target.value }))}
                    placeholder="Present"
                  />
                </label>
                <label className="adm-field">
                  <span>Order</span>
                  <input
                    type="number"
                    value={experienceForm.order}
                    onChange={(e) => setExperienceForm((p) => ({ ...p, order: Number(e.target.value) }))}
                  />
                </label>
              </div>
              <label className="adm-field">
                <span>Description (start lines with &quot;- &quot; for bullet points)</span>
                <textarea
                  rows={4}
                  value={experienceForm.description}
                  onChange={(e) => setExperienceForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="- Led SCADA/HMI commissioning across packaging lines&#10;- Integrated machine vision checks with PLC reject logic"
                />
              </label>
              <label className="adm-field">
                <span>Skills / Highlights (comma separated)</span>
                <input
                  value={experienceForm.highlights}
                  onChange={(e) => setExperienceForm((p) => ({ ...p, highlights: e.target.value }))}
                  placeholder="SCADA / HMI, Machine Vision, MQTT, OPC UA"
                />
              </label>
              <label className="adm-check">
                <input
                  type="checkbox"
                  checked={experienceForm.enabled !== false}
                  onChange={(e) => setExperienceForm((p) => ({ ...p, enabled: e.target.checked }))}
                />
                Enabled (visible on site)
              </label>
              <div className="adm-actions">
                <button
                  type="button"
                  className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
                  disabled={busy || !experienceForm.role.trim()}
                  onClick={() =>
                    run(async () => {
                      const payload = {
                        ...experienceForm,
                        highlights: experienceForm.highlights
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }
                      if (editingExperienceId) {
                        await api.updateExperience(editingExperienceId, payload)
                        setEditingExperienceId(null)
                      } else {
                        await api.createExperience(payload)
                      }
                      setExperienceForm(emptyExperience)
                    }, editingExperienceId ? 'Experience updated' : 'Experience added')
                  }
                >
                  {editingExperienceId ? 'Update experience' : 'Add experience'}
                </button>
                {editingExperienceId ? (
                  <button
                    type="button"
                    className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
                    onClick={() => {
                      setEditingExperienceId(null)
                      setExperienceForm(emptyExperience)
                    }}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>

              <h3>All experience</h3>
              <div className="adm-list">
                {(experience || []).map((item) => {
                  const isHidden = item.enabled === false
                  return (
                    <article key={item.id} className="adm-list__item">
                      <div className="adm-list__lead">
                        {item.companyLogoUrl ? (
                          <img className="adm-image-field__thumb" src={item.companyLogoUrl} alt="" />
                        ) : null}
                        <div>
                          <strong>
                            {item.role} · {item.company} {isHidden ? '(Hidden)' : ''}
                          </strong>
                          <p>
                            {item.startDate} — {item.endDate}
                            {item.employmentType ? ` · ${item.employmentType}` : ''}
                            {item.workMode ? ` · ${item.workMode}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="adm-actions">
                        <button
                          type="button"
                          className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
                          disabled={busy}
                          onClick={() => {
                            const nextEnabled = item.enabled === false
                            return run(async () => {
                              await api.updateExperience(item.id, { ...item, enabled: nextEnabled })
                              if (editingExperienceId === item.id) {
                                setExperienceForm((p) => ({ ...p, enabled: nextEnabled }))
                              }
                            }, nextEnabled ? 'Experience unhidden' : 'Experience hidden')
                          }}
                        >
                          {isHidden ? 'Unhide' : 'Hide'}
                        </button>
                        <button type="button" className="lg-toolbar__btn" onClick={() => startEditExperience(item)} aria-label="Edit">
                          <Icon name="compose" />
                        </button>
                        <button
                          type="button"
                          className="lg-toolbar__btn"
                          onClick={() => run(() => api.deleteExperience(item.id), 'Experience deleted')}
                          aria-label="Delete"
                        >
                          <Icon name="trash" />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div className="adm-stack">
              <h2>{editingSkillId ? 'Edit skill' : 'Add skill / learning'}</h2>
              <p className="adm-hint">
                Add a logo image URL or pick an icon name (plug, cpu, gauge, signal, server, activity…). Write details
                like how you use Modbus in real work.
              </p>
              <div className="adm-grid">
                <label className="adm-field">
                  <span>Name</span>
                  <input
                    value={skillForm.name}
                    onChange={(e) => setSkillForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Modbus"
                  />
                </label>
                <label className="adm-field">
                  <span>Level</span>
                  <input
                    value={skillForm.level}
                    onChange={(e) => setSkillForm((p) => ({ ...p, level: e.target.value }))}
                    placeholder="Skilled"
                  />
                </label>
                <IconPicker
                  label="Skill icon"
                  value={skillForm.icon}
                  fallback="zap"
                  onChange={(icon) => setSkillForm((p) => ({ ...p, icon }))}
                />
                <ImageField
                  label="Logo (optional)"
                  folder="skills"
                  value={skillForm.logoUrl}
                  onChange={(url) => setSkillForm((p) => ({ ...p, logoUrl: url }))}
                />
                <label className="adm-field">
                  <span>Order</span>
                  <input
                    type="number"
                    value={skillForm.order}
                    onChange={(e) => setSkillForm((p) => ({ ...p, order: Number(e.target.value) }))}
                  />
                </label>
              </div>
              <label className="adm-field">
                <span>Short summary</span>
                <input
                  value={skillForm.summary}
                  onChange={(e) => setSkillForm((p) => ({ ...p, summary: e.target.value }))}
                  placeholder="Industrial serial & TCP fieldbus for PLCs and sensors."
                />
              </label>
              <label className="adm-field">
                <span>Details</span>
                <textarea
                  rows={4}
                  value={skillForm.details}
                  onChange={(e) => setSkillForm((p) => ({ ...p, details: e.target.value }))}
                  placeholder="Write how you apply this skill..."
                />
              </label>
              <ProjectPicker
                label="Related projects for this skill"
                value={skillForm.projectIds}
                onChange={(projectIds) => setSkillForm((p) => ({ ...p, projectIds }))}
              />
              <label className="adm-check">
                <input
                  type="checkbox"
                  checked={skillForm.enabled !== false}
                  onChange={(e) => setSkillForm((p) => ({ ...p, enabled: e.target.checked }))}
                />
                Enabled (visible on site)
              </label>
              <div className="adm-actions">
                <button
                  type="button"
                  className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
                  disabled={busy || !skillForm.name.trim()}
                  onClick={() =>
                    run(async () => {
                      if (editingSkillId) {
                        await api.updateSkill(editingSkillId, skillForm)
                        setEditingSkillId(null)
                      } else {
                        await api.createSkill(skillForm)
                      }
                      setSkillForm(emptySkill)
                    }, editingSkillId ? 'Skill updated' : 'Skill added')
                  }
                >
                  {editingSkillId ? 'Update skill' : 'Add skill'}
                </button>
                {editingSkillId ? (
                  <button
                    type="button"
                    className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
                    onClick={() => {
                      setEditingSkillId(null)
                      setSkillForm(emptySkill)
                    }}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>

              <h3>All skills & learnings</h3>
              <div className="adm-list">
                {(skills || []).map((item) => (
                  <article key={item.id} className="adm-list__item">
                    <div>
                      <strong>
                        {item.name} · {item.level}
                      </strong>
                      <p>{item.summary || item.details}</p>
                    </div>
                    <div className="adm-actions">
                      <button type="button" className="lg-toolbar__btn" onClick={() => startEditSkill(item)}>
                        <Icon name="compose" />
                      </button>
                      <button
                        type="button"
                        className="lg-toolbar__btn"
                        onClick={() => run(() => api.deleteSkill(item.id), 'Skill deleted')}
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === 'homepage' && <AdminHomepage busy={busy} run={run} />}

          {tab === 'tech' && <AdminTechAreas busy={busy} run={run} />}

          {tab === 'icons' && <AdminIcons busy={busy} run={run} />}

          {tab === 'cv' && <AdminCv busy={busy} run={run} />}

          {tab === 'visibility' && <AdminVisibility busy={busy} run={run} />}

          {tab === 'stats' && (
            <div className="adm-stack">
              <h2>Homepage stats</h2>
              <p className="adm-hint">
                Projects, Years Experience, Core Domains, and Technologies automatically update live from your
                actual portfolio data and dates.
              </p>
              {(statsForm || []).map((item, index) => {
                const live = resolveStatItem(item, content)
                return (
                  <div key={item.id || index} className="adm-stat-row">
                    <div className="adm-grid">
                      <label className="adm-field">
                        <span>{live.auto ? `Value (${live.sourceLabel})` : 'Value'}</span>
                        <input
                          value={live.auto ? live.value : item.value}
                          disabled={live.auto}
                          title={live.title}
                          onChange={(e) =>
                            setStatsForm((list) =>
                              list.map((row, i) => (i === index ? { ...row, value: e.target.value } : row)),
                            )
                          }
                        />
                      </label>
                      <label className="adm-field">
                        <span>Label</span>
                        <input
                          value={item.label}
                          onChange={(e) =>
                            setStatsForm((list) =>
                              list.map((row, i) => (i === index ? { ...row, label: e.target.value } : row)),
                            )
                          }
                        />
                      </label>
                    </div>
                    {live.auto ? <p className="adm-hint">Live sync: {live.title}</p> : null}
                    <IconPicker
                      label="Stat icon"
                      value={item.icon}
                      fallback="grid"
                      onChange={(icon) =>
                        setStatsForm((list) => list.map((row, i) => (i === index ? { ...row, icon } : row)))
                      }
                    />
                  </div>
                )
              })}
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
                disabled={busy}
                onClick={() => run(() => api.saveStats(statsForm), 'Stats saved')}
              >
                Save stats
              </button>
              <p className="adm-hint">Content groups: {Object.keys(content || {}).join(', ')}</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
