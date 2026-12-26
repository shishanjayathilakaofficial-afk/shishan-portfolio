import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, clearToken } from '../../api/client'
import Backdrop from '../../components/Backdrop'
import Icon from '../../components/Icon'
import { useContent } from '../../context/ContentContext'
import AdminHomepage from './AdminHomepage'
import AdminTechAreas from './AdminTechAreas'
import AdminVisibility from './AdminVisibility'
import ImageField from './ImageField'
import ProjectPicker from './ProjectPicker'

const tabs = [
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'homepage', label: 'Home Page', icon: 'home' },
  { id: 'projects', label: 'Corporate', icon: 'factory' },
  { id: 'mini', label: 'Mini Projects', icon: 'grid' },
  { id: 'experience', label: 'Experience', icon: 'calendar' },
  { id: 'skills', label: 'Skills', icon: 'zap' },
  { id: 'tech', label: 'Technologies', icon: 'cpu' },
  { id: 'visibility', label: 'Visibility', icon: 'toggle' },
  { id: 'stats', label: 'Stats', icon: 'chart-bar' },
]

const emptyProject = {
  title: '',
  category: '',
  description: '',
  imageUrl: '',
  link: '',
  featured: true,
  enabled: true,
  order: 1,
}

const emptyExperience = {
  company: '',
  role: '',
  location: '',
  startDate: '',
  endDate: 'Present',
  description: '',
  highlights: '',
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
        <ImageField
          label="Image"
          folder="projects"
          value={form.imageUrl}
          onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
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
      <label className="adm-field">
        <span>Description</span>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        />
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
          return (
            <article key={item.id} className="adm-list__item">
              <div>
                <strong>
                  {item.title} {isHidden ? '(Hidden)' : ''}
                </strong>
                <p>
                  {item.category} · order {item.order}
                </p>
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
      await refresh()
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
      imageUrl: item.imageUrl || '',
      link: item.link || '',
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
      imageUrl: item.imageUrl || '',
      link: item.link || '',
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
      role: item.role || '',
      location: item.location || '',
      startDate: item.startDate || '',
      endDate: item.endDate || 'Present',
      description: item.description || '',
      highlights: (item.highlights || []).join(', '),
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
                  ['linkedin', 'LinkedIn'],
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
                  if (editingProjectId) {
                    await api.updateProject(editingProjectId, projectForm)
                    setEditingProjectId(null)
                  } else {
                    await api.createProject(projectForm)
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
                  if (editingMiniId) {
                    await api.updateMiniProject(editingMiniId, miniForm)
                    setEditingMiniId(null)
                  } else {
                    await api.createMiniProject(miniForm)
                  }
                  setMiniForm(emptyProject)
                }, editingMiniId ? 'Mini project updated' : 'Mini project added')
              }
            />
          )}

          {tab === 'experience' && (
            <div className="adm-stack">
              <h2>{editingExperienceId ? 'Edit experience' : 'Add experience'}</h2>
              <div className="adm-grid">
                {[
                  ['role', 'Role'],
                  ['company', 'Company'],
                  ['location', 'Location'],
                  ['startDate', 'Start'],
                  ['endDate', 'End'],
                  ['order', 'Order'],
                ].map(([key, label]) => (
                  <label key={key} className="adm-field">
                    <span>{label}</span>
                    <input
                      type={key === 'order' ? 'number' : 'text'}
                      value={experienceForm[key]}
                      onChange={(e) =>
                        setExperienceForm((p) => ({
                          ...p,
                          [key]: key === 'order' ? Number(e.target.value) : e.target.value,
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
              <label className="adm-field">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={experienceForm.description}
                  onChange={(e) => setExperienceForm((p) => ({ ...p, description: e.target.value }))}
                />
              </label>
              <label className="adm-field">
                <span>Highlights (comma separated)</span>
                <input
                  value={experienceForm.highlights}
                  onChange={(e) => setExperienceForm((p) => ({ ...p, highlights: e.target.value }))}
                />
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
                {(experience || []).map((item) => (
                  <article key={item.id} className="adm-list__item">
                    <div>
                      <strong>
                        {item.role} · {item.company}
                      </strong>
                      <p>
                        {item.startDate} — {item.endDate}
                      </p>
                    </div>
                    <div className="adm-actions">
                      <button type="button" className="lg-toolbar__btn" onClick={() => startEditExperience(item)}>
                        <Icon name="compose" />
                      </button>
                      <button
                        type="button"
                        className="lg-toolbar__btn"
                        onClick={() => run(() => api.deleteExperience(item.id), 'Experience deleted')}
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  </article>
                ))}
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
                <label className="adm-field">
                  <span>Icon name</span>
                  <input
                    value={skillForm.icon}
                    onChange={(e) => setSkillForm((p) => ({ ...p, icon: e.target.value }))}
                    placeholder="plug"
                  />
                </label>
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

          {tab === 'visibility' && <AdminVisibility busy={busy} run={run} />}

          {tab === 'stats' && (
            <div className="adm-stack">
              <h2>Homepage stats</h2>
              {(statsForm || []).map((item, index) => (
                <div key={item.id || index} className="adm-grid">
                  <label className="adm-field">
                    <span>Value</span>
                    <input
                      value={item.value}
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
                  <label className="adm-field">
                    <span>Icon</span>
                    <input
                      value={item.icon}
                      onChange={(e) =>
                        setStatsForm((list) =>
                          list.map((row, i) => (i === index ? { ...row, icon: e.target.value } : row)),
                        )
                      }
                    />
                  </label>
                </div>
              ))}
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
