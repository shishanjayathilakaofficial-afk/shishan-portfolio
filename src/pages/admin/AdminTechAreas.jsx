import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Icon from '../../components/Icon'
import { useContent } from '../../context/ContentContext'
import IconPicker from './IconPicker'
import ImageField from './ImageField'
import ProjectPicker from './ProjectPicker'

const emptyArea = {
  title: '',
  description: '',
  icon: 'grid',
  imageUrl: '',
  logoUrl: '',
  projectIds: [],
  enabled: true,
  order: 1,
  items: [],
}

const emptyItem = {
  name: '',
  icon: 'check',
  logoUrl: '',
  imageUrl: '',
  summary: '',
  projectIds: [],
  enabled: true,
  order: 1,
}

export default function AdminTechAreas({ busy, run }) {
  const { techAreas } = useContent()
  const [areaForm, setAreaForm] = useState(emptyArea)
  const [editingAreaId, setEditingAreaId] = useState(null)
  const [selectedAreaId, setSelectedAreaId] = useState('')
  const [itemForm, setItemForm] = useState(emptyItem)
  const [editingItemId, setEditingItemId] = useState(null)

  useEffect(() => {
    if (!selectedAreaId && techAreas?.[0]?.id) setSelectedAreaId(techAreas[0].id)
  }, [techAreas, selectedAreaId])

  const selectedArea = (techAreas || []).find((a) => a.id === selectedAreaId)

  function startEditArea(area) {
    setEditingAreaId(area.id)
    setSelectedAreaId(area.id)
    setAreaForm({
      title: area.title || '',
      description: area.description || '',
      icon: area.icon || 'grid',
      imageUrl: area.imageUrl || '',
      logoUrl: area.logoUrl || '',
      projectIds: Array.isArray(area.projectIds) ? area.projectIds : [],
      enabled: area.enabled !== false,
      order: area.order || 1,
      items: area.items || [],
    })
  }

  function startEditItem(item) {
    setEditingItemId(item.id)
    setItemForm({
      name: item.name || '',
      icon: item.icon || 'check',
      logoUrl: item.logoUrl || '',
      imageUrl: item.imageUrl || '',
      summary: item.summary || '',
      projectIds: Array.isArray(item.projectIds) ? item.projectIds : [],
      enabled: item.enabled !== false,
      order: item.order || 1,
    })
  }

  return (
    <div className="adm-stack">
      <h2>Mastered Industry Ready Technologies</h2>
      <p className="adm-hint">
        Manage focus areas (Machine Vision, IoT, Designing…) and decorate each with images, logos, and technology
        cards.
      </p>

      <h3>{editingAreaId ? 'Edit area' : 'Add area'}</h3>
      <div className="adm-grid">
        <label className="adm-field">
          <span>Title</span>
          <input value={areaForm.title} onChange={(e) => setAreaForm((p) => ({ ...p, title: e.target.value }))} />
        </label>
        <IconPicker
          label="Area icon"
          value={areaForm.icon}
          fallback="grid"
          onChange={(icon) => setAreaForm((p) => ({ ...p, icon }))}
        />
        <ImageField
          label="Cover image"
          folder="tech-areas"
          value={areaForm.imageUrl}
          onChange={(url) => setAreaForm((p) => ({ ...p, imageUrl: url }))}
        />
        <ImageField
          label="Area logo"
          folder="tech-areas"
          value={areaForm.logoUrl}
          onChange={(url) => setAreaForm((p) => ({ ...p, logoUrl: url }))}
        />
        <label className="adm-field">
          <span>Order</span>
          <input
            type="number"
            value={areaForm.order}
            onChange={(e) => setAreaForm((p) => ({ ...p, order: Number(e.target.value) }))}
          />
        </label>
      </div>
      <label className="adm-field">
        <span>Description</span>
        <textarea
          rows={2}
          value={areaForm.description}
          onChange={(e) => setAreaForm((p) => ({ ...p, description: e.target.value }))}
        />
      </label>
      <ProjectPicker
        label="Related projects for this area"
        value={areaForm.projectIds}
        onChange={(projectIds) => setAreaForm((p) => ({ ...p, projectIds }))}
      />
      <label className="adm-check">
        <input
          type="checkbox"
          checked={areaForm.enabled}
          onChange={(e) => setAreaForm((p) => ({ ...p, enabled: e.target.checked }))}
        />
        Area enabled
      </label>
      <div className="adm-actions">
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
          disabled={busy || !areaForm.title.trim()}
          onClick={() =>
            run(async () => {
              if (editingAreaId) {
                const existing = techAreas.find((a) => a.id === editingAreaId)
                await api.updateTechArea(editingAreaId, { ...existing, ...areaForm, items: existing?.items || [] })
                setEditingAreaId(null)
              } else {
                await api.createTechArea({ ...areaForm, items: [] })
              }
              setAreaForm(emptyArea)
            }, editingAreaId ? 'Area updated' : 'Area added')
          }
        >
          {editingAreaId ? 'Update area' : 'Add area'}
        </button>
        {editingAreaId ? (
          <button
            type="button"
            className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
            onClick={() => {
              setEditingAreaId(null)
              setAreaForm(emptyArea)
            }}
          >
            Cancel
          </button>
        ) : null}
      </div>

      <h3>All areas</h3>
      <div className="adm-list">
        {(techAreas || []).map((area) => (
          <article key={area.id} className="adm-list__item">
            <div>
              <strong>
                {area.title} {area.enabled === false ? '(disabled)' : ''}
              </strong>
              <p>
                {(area.items || []).length} technologies · order {area.order}
              </p>
            </div>
            <div className="adm-actions">
              <button type="button" className="lg-toolbar__btn" onClick={() => setSelectedAreaId(area.id)} title="Manage items">
                <Icon name="grid" />
              </button>
              <button type="button" className="lg-toolbar__btn" onClick={() => startEditArea(area)}>
                <Icon name="compose" />
              </button>
              <button
                type="button"
                className="lg-toolbar__btn"
                onClick={() => run(() => api.deleteTechArea(area.id), 'Area deleted')}
              >
                <Icon name="trash" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <h3>Technologies in area</h3>
      <label className="adm-field">
        <span>Selected area</span>
        <select value={selectedAreaId} onChange={(e) => setSelectedAreaId(e.target.value)}>
          {(techAreas || []).map((area) => (
            <option key={area.id} value={area.id}>
              {area.title}
            </option>
          ))}
        </select>
      </label>

      {selectedArea ? (
        <>
          <div className="adm-grid">
            <label className="adm-field">
              <span>Name</span>
              <input
                value={itemForm.name}
                onChange={(e) => setItemForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="SolidWorks Designs"
              />
            </label>
            <IconPicker
              label="Technology icon"
              value={itemForm.icon}
              fallback="check"
              onChange={(icon) => setItemForm((p) => ({ ...p, icon }))}
            />
            <ImageField
              label="Logo"
              folder="tech-items"
              value={itemForm.logoUrl}
              onChange={(url) => setItemForm((p) => ({ ...p, logoUrl: url }))}
            />
            <ImageField
              label="Image"
              folder="tech-items"
              value={itemForm.imageUrl}
              onChange={(url) => setItemForm((p) => ({ ...p, imageUrl: url }))}
            />
            <label className="adm-field">
              <span>Order</span>
              <input
                type="number"
                value={itemForm.order}
                onChange={(e) => setItemForm((p) => ({ ...p, order: Number(e.target.value) }))}
              />
            </label>
          </div>
          <label className="adm-field">
            <span>Summary</span>
            <textarea
              rows={2}
              value={itemForm.summary}
              onChange={(e) => setItemForm((p) => ({ ...p, summary: e.target.value }))}
            />
          </label>
          <ProjectPicker
            label="Related projects for this technology"
            value={itemForm.projectIds}
            onChange={(projectIds) => setItemForm((p) => ({ ...p, projectIds }))}
          />
          <label className="adm-check">
            <input
              type="checkbox"
              checked={itemForm.enabled}
              onChange={(e) => setItemForm((p) => ({ ...p, enabled: e.target.checked }))}
            />
            Technology enabled
          </label>
          <div className="adm-actions">
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-primary"
              disabled={busy || !itemForm.name.trim()}
              onClick={() =>
                run(async () => {
                  const items = [...(selectedArea.items || [])]
                  if (editingItemId) {
                    const idx = items.findIndex((i) => i.id === editingItemId)
                    if (idx >= 0) items[idx] = { ...items[idx], ...itemForm, id: editingItemId }
                    setEditingItemId(null)
                  } else {
                    items.push({ ...itemForm, id: crypto.randomUUID() })
                  }
                  items.sort((a, b) => (a.order || 0) - (b.order || 0))
                  await api.updateTechArea(selectedArea.id, { ...selectedArea, items })
                  setItemForm(emptyItem)
                }, editingItemId ? 'Technology updated' : 'Technology added')
              }
            >
              {editingItemId ? 'Update technology' : 'Add technology'}
            </button>
            {editingItemId ? (
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
                onClick={() => {
                  setEditingItemId(null)
                  setItemForm(emptyItem)
                }}
              >
                Cancel
              </button>
            ) : null}
          </div>

          <div className="adm-list">
            {(selectedArea.items || []).map((item) => (
              <article key={item.id} className="adm-list__item">
                <div>
                  <strong>
                    {item.name} {item.enabled === false ? '(disabled)' : ''}
                  </strong>
                  <p>{item.summary}</p>
                </div>
                <div className="adm-actions">
                  <button type="button" className="lg-toolbar__btn" onClick={() => startEditItem(item)}>
                    <Icon name="compose" />
                  </button>
                  <button
                    type="button"
                    className="lg-toolbar__btn"
                    onClick={() =>
                      run(async () => {
                        const items = (selectedArea.items || []).filter((i) => i.id !== item.id)
                        await api.updateTechArea(selectedArea.id, { ...selectedArea, items })
                      }, 'Technology deleted')
                    }
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <p className="adm-hint">Create an area first.</p>
      )}
    </div>
  )
}
