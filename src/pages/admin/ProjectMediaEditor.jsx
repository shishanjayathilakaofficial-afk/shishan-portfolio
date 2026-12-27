import { useRef, useState } from 'react'
import { api } from '../../api/client'
import Icon from '../../components/Icon'
import { isLikelyVideoUrl, parseVideoSource } from '../../lib/media'

export default function ProjectMediaEditor({
  imageUrl,
  videoUrl,
  mediaGallery,
  onChangeImage,
  onChangeVideo,
  onChangeGallery,
  folder = 'projects',
}) {
  const photoInputRef = useRef(null)
  const videoInputRef = useRef(null)
  const galleryPhotoInputRef = useRef(null)
  const galleryVideoInputRef = useRef(null)

  const [busyLabel, setBusyLabel] = useState('')
  const [error, setError] = useState('')
  const [urlInput, setUrlInput] = useState('')
  const [urlType, setUrlType] = useState('auto')

  const gallery = Array.isArray(mediaGallery) ? mediaGallery : []
  const parsedPrimaryVideo = parseVideoSource(videoUrl)

  async function uploadSingle(file, targetFolder, onDone, label) {
    setBusyLabel(label)
    setError('')
    try {
      const { url } = await api.uploadMedia(file, targetFolder)
      onDone(url)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setBusyLabel('')
    }
  }

  async function handleCoverPhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    await uploadSingle(file, folder, onChangeImage, 'Uploading cover photo…')
  }

  async function handleDemoVideo(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    await uploadSingle(file, `${folder}-videos`, onChangeVideo, 'Uploading demo video…')
  }

  async function handleGalleryFiles(e, forcedType) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    setError('')
    const added = []
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i]
        const isVid = forcedType === 'video' || file.type.startsWith('video/')
        setBusyLabel(`Uploading ${isVid ? 'video' : 'photo'} ${i + 1} of ${files.length}…`)
        const { url } = await api.uploadMedia(file, isVid ? `${folder}-videos` : `${folder}-gallery`)
        added.push({
          id: `media-${Date.now()}-${i}`,
          type: isVid ? 'video' : 'image',
          url,
          caption: '',
        })
      }
      onChangeGallery([...gallery, ...added])
    } catch (err) {
      setError(err.message || 'Gallery upload failed')
      if (added.length) onChangeGallery([...gallery, ...added])
    } finally {
      setBusyLabel('')
    }
  }

  function handleAddUrl() {
    const trimmed = urlInput.trim()
    if (!trimmed) return
    const type = urlType === 'auto' ? (isLikelyVideoUrl(trimmed) ? 'video' : 'image') : urlType
    onChangeGallery([
      ...gallery,
      {
        id: `media-${Date.now()}`,
        type,
        url: trimmed,
        caption: '',
      },
    ])
    setUrlInput('')
  }

  function updateItem(index, patch) {
    onChangeGallery(gallery.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  function removeItem(index) {
    onChangeGallery(gallery.filter((_, i) => i !== index))
  }

  function moveItem(index, dir) {
    const target = index + dir
    if (target < 0 || target >= gallery.length) return
    const next = [...gallery]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChangeGallery(next)
  }

  return (
    <div className="adm-kpi-editor adm-media-editor">
      <div className="adm-kpi-card__head">
        <h3>Project Photos &amp; Videos</h3>
        {busyLabel ? <span className="adm-kpi-card__preview">{busyLabel}</span> : null}
      </div>
      <p className="adm-hint">
        Upload or update a cover photo, demo walkthrough video (MP4/WebM/MOV up to 50 MB or YouTube/Vimeo/Loom URL),
        and an unlimited photo &amp; video gallery shown on the project&apos;s case study page.
      </p>

      {error ? <p className="adm-error">{error}</p> : null}

      {/* Primary Cover Photo */}
      <div className="adm-kpi-card">
        <div className="adm-kpi-card__head">
          <strong>Cover Photo</strong>
          <div className="adm-actions">
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
              disabled={Boolean(busyLabel)}
              onClick={() => photoInputRef.current?.click()}
            >
              <Icon name="share" className="ic" />
              {imageUrl ? 'Replace Photo' : 'Upload Photo'}
            </button>
            {imageUrl ? (
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost adm-danger"
                onClick={() => onChangeImage('')}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
        <div className="adm-media-primary">
          {imageUrl ? (
            <img className="adm-media-primary__img" src={imageUrl} alt="Project cover preview" />
          ) : (
            <div className="adm-media-primary__empty">No cover photo — card displays OT→IT blueprint schematic</div>
          )}
          <input
            value={imageUrl || ''}
            onChange={(e) => onChangeImage(e.target.value)}
            placeholder="https://… or click Upload Photo"
          />
        </div>
        <input ref={photoInputRef} type="file" accept="image/*" hidden onChange={handleCoverPhoto} />
      </div>

      {/* Primary Demo Video */}
      <div className="adm-kpi-card">
        <div className="adm-kpi-card__head">
          <strong>Demo / Walkthrough Video</strong>
          <div className="adm-actions">
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
              disabled={Boolean(busyLabel)}
              onClick={() => videoInputRef.current?.click()}
            >
              <Icon name="play" className="ic" />
              {videoUrl ? 'Replace Video' : 'Upload Video'}
            </button>
            {videoUrl ? (
              <button
                type="button"
                className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost adm-danger"
                onClick={() => onChangeVideo('')}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
        <div className="adm-media-primary">
          {parsedPrimaryVideo ? (
            parsedPrimaryVideo.kind === 'embed' ? (
              <div className="adm-media-primary__video">
                <iframe
                  src={parsedPrimaryVideo.embedUrl}
                  title="Demo video preview"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                className="adm-media-primary__video"
                src={parsedPrimaryVideo.url}
                poster={imageUrl || undefined}
                controls
                playsInline
                preload="metadata"
              />
            )
          ) : (
            <div className="adm-media-primary__empty">
              Optional demo video — upload MP4 / WebM / MOV (max 50 MB) or paste YouTube / Vimeo / Loom link
            </div>
          )}
          <input
            value={videoUrl || ''}
            onChange={(e) => onChangeVideo(e.target.value)}
            placeholder="https://youtube.com/watch?v=… or upload MP4/WebM/MOV"
          />
        </div>
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/ogg"
          hidden
          onChange={handleDemoVideo}
        />
      </div>

      {/* Multi-item Photo & Video Gallery */}
      <div className="adm-kpi-card">
        <div className="adm-kpi-card__head">
          <strong>Photo &amp; Video Gallery ({gallery.length})</strong>
          <div className="adm-actions">
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
              disabled={Boolean(busyLabel)}
              onClick={() => galleryPhotoInputRef.current?.click()}
            >
              <Icon name="plus" className="ic" />
              Upload Photos
            </button>
            <button
              type="button"
              className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
              disabled={Boolean(busyLabel)}
              onClick={() => galleryVideoInputRef.current?.click()}
            >
              <Icon name="play" className="ic" />
              Upload Video
            </button>
          </div>
        </div>

        <div className="adm-media-url-bar">
          <input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste photo URL or YouTube / Vimeo / Loom video link…"
          />
          <select value={urlType} onChange={(e) => setUrlType(e.target.value)} aria-label="Media type">
            <option value="auto">Auto</option>
            <option value="image">Photo</option>
            <option value="video">Video</option>
          </select>
          <button
            type="button"
            className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
            disabled={!urlInput.trim()}
            onClick={handleAddUrl}
          >
            Add URL
          </button>
        </div>

        {gallery.length ? (
          <div className="adm-media-gallery">
            {gallery.map((item, idx) => {
              const parsed = item.type === 'video' ? parseVideoSource(item.url) : null
              return (
                <div key={item.id || idx} className="adm-media-tile">
                  <div className="adm-media-tile__preview">
                    {item.type === 'video' ? (
                      parsed?.kind === 'embed' ? (
                        <div className="adm-media-tile__embed">
                          <Icon name="play" className="ic" />
                          <span>{parsed.provider} Video</span>
                        </div>
                      ) : (
                        <video src={item.url} muted playsInline preload="metadata" />
                      )
                    ) : (
                      <img src={item.url} alt={item.caption || 'Gallery media'} />
                    )}
                    <span className="adm-media-tile__kind">{item.type === 'video' ? 'Video' : 'Photo'}</span>
                  </div>

                  <input
                    value={item.caption || ''}
                    placeholder="Caption (optional)…"
                    onChange={(e) => updateItem(idx, { caption: e.target.value })}
                  />

                  <div className="adm-media-tile__actions">
                    {item.type !== 'video' ? (
                      <button
                        type="button"
                        className="adm-media-mini-btn"
                        title="Use as project cover photo"
                        onClick={() => onChangeImage(item.url)}
                      >
                        Set Cover
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="adm-media-mini-btn"
                        title="Use as main demo video"
                        onClick={() => onChangeVideo(item.url)}
                      >
                        Set Demo
                      </button>
                    )}
                    <button
                      type="button"
                      className="adm-media-mini-btn"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label="Move earlier"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="adm-media-mini-btn"
                      disabled={idx === gallery.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label="Move later"
                    >
                      →
                    </button>
                    <button
                      type="button"
                      className="adm-media-mini-btn adm-danger"
                      onClick={() => removeItem(idx)}
                      aria-label="Remove media"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}

        <input
          ref={galleryPhotoInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => handleGalleryFiles(e, 'image')}
        />
        <input
          ref={galleryVideoInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/ogg"
          multiple
          hidden
          onChange={(e) => handleGalleryFiles(e, 'video')}
        />
      </div>
    </div>
  )
}
