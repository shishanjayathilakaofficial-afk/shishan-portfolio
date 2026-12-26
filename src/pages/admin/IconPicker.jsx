import { useRef, useState } from 'react'
import { api } from '../../api/client'
import Icon from '../../components/Icon'
import { ICON_NAMES } from '../../lib/icons'

export default function IconPicker({ label = 'Icon', value = '', onChange, fallback = 'grid', folder = 'icons' }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)

  const current = value || fallback
  const filtered = query.trim()
    ? ICON_NAMES.filter((n) => n.includes(query.trim().toLowerCase()))
    : ICON_NAMES

  async function handleUpload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const { url } = await api.uploadMedia(file, folder)
      onChange(url)
      setOpen(false)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="adm-field adm-icon-field">
      <span>{label}</span>
      <div className="adm-icon-field__row">
        <span className="adm-icon-field__preview" title={current}>
          <Icon name={current} className="ic" />
        </span>
        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={fallback}
        />
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Close' : 'Pick'}
        </button>
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          title="Upload custom icon image"
        >
          {uploading ? '…' : 'Upload'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleUpload} />
      </div>

      {error ? <small className="adm-error">{error}</small> : null}

      {open ? (
        <div className="adm-icon-tray">
          <div className="adm-icon-tray__bar">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons (cpu, factory, zap, signal…)"
            />
            {value ? (
              <button
                type="button"
                className="adm-icon-tray__clear"
                onClick={() => {
                  onChange('')
                  setOpen(false)
                }}
              >
                Reset
              </button>
            ) : null}
          </div>
          <div className="adm-icon-tray__grid">
            {filtered.map((name) => (
              <button
                key={name}
                type="button"
                className={`adm-icon-tray__btn ${value === name ? 'is-selected' : ''}`}
                title={name}
                onClick={() => {
                  onChange(name)
                  setOpen(false)
                }}
              >
                <Icon name={name} className="ic" />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
