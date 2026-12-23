import { useRef, useState } from 'react'
import { api } from '../../api/client'
import Icon from '../../components/Icon'

export default function ImageField({ label, value, onChange, folder = 'uploads', accept = 'image/*' }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const { url } = await api.uploadMedia(file, folder)
      onChange(url)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="adm-field adm-image-field">
      <span>{label}</span>
      <div className="adm-image-field__row">
        {value && accept.startsWith('image') ? <img className="adm-image-field__thumb" src={value} alt="" /> : null}
        <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://… or upload" />
        <button
          type="button"
          className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Icon name="share" className="ic" />
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
        <input ref={inputRef} type="file" accept={accept} hidden onChange={handleFile} />
      </div>
      {error ? <small className="adm-error">{error}</small> : null}
    </div>
  )
}
