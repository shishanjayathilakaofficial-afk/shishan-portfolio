import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'
import { parseVideoSource } from '../lib/media'

export default function ProjectMediaGallery({ project }) {
  const [lightboxIdx, setLightboxIdx] = useState(null)

  const primaryVideo = parseVideoSource(project?.videoUrl)
  const rawGallery = Array.isArray(project?.mediaGallery)
    ? project.mediaGallery.filter((m) => m && String(m.url || '').trim())
    : []

  const lightboxItems = rawGallery.map((item, idx) => ({
    id: item.id || `m-${idx}`,
    type: item.type === 'video' ? 'video' : 'image',
    url: item.url,
    caption: item.caption || '',
    parsedVideo: item.type === 'video' ? parseVideoSource(item.url) : null,
  }))

  const activeItem = lightboxIdx !== null ? lightboxItems[lightboxIdx] || null : null

  useEffect(() => {
    if (lightboxIdx === null) return
    function onKey(e) {
      if (e.key === 'Escape') setLightboxIdx(null)
      if (e.key === 'ArrowRight' && lightboxItems.length > 1) {
        setLightboxIdx((i) => (i + 1) % lightboxItems.length)
      }
      if (e.key === 'ArrowLeft' && lightboxItems.length > 1) {
        setLightboxIdx((i) => (i - 1 + lightboxItems.length) % lightboxItems.length)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIdx, lightboxItems.length])

  if (!primaryVideo && !lightboxItems.length) return null

  return (
    <div className="pf-media-showcase">
      {primaryVideo ? (
        <div className="pf-media-video-block">
          <span className="pf-rel-chips__label">Project Demo Video</span>
          <div className="pf-media-video-frame">
            {primaryVideo.kind === 'embed' ? (
              <iframe
                src={primaryVideo.embedUrl}
                title={`${project?.title || 'Project'} demo video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                src={primaryVideo.url}
                poster={project?.imageUrl || undefined}
                controls
                playsInline
                preload="metadata"
              />
            )}
          </div>
        </div>
      ) : null}

      {lightboxItems.length ? (
        <div className="pf-media-gallery-block">
          <span className="pf-rel-chips__label">
            Photos &amp; Videos Gallery ({lightboxItems.length})
          </span>
          <div className="pf-media-grid">
            {lightboxItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className="pf-media-card"
                onClick={() => setLightboxIdx(idx)}
                aria-label={`View ${item.caption || `${item.type} ${idx + 1}`}`}
              >
                <div className="pf-media-card__thumb">
                  {item.type === 'video' ? (
                    item.parsedVideo?.kind === 'embed' ? (
                      <div className="pf-media-card__embed-placeholder">
                        <span className="pf-media-card__play">
                          <Icon name="play" className="ic" />
                        </span>
                        <span>{item.parsedVideo.provider} Video</span>
                      </div>
                    ) : (
                      <>
                        <video src={item.url} muted playsInline preload="metadata" />
                        <span className="pf-media-card__play-overlay">
                          <Icon name="play" className="ic" />
                        </span>
                      </>
                    )
                  ) : (
                    <img src={item.url} alt={item.caption || `${project?.title || 'Project'} photo`} loading="lazy" />
                  )}
                </div>
                {item.caption ? <span className="pf-media-card__cap">{item.caption}</span> : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {activeItem && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="pf-kpi-modal-backdrop pf-lightbox-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label="Project media viewer"
              onClick={() => setLightboxIdx(null)}
            >
              <div className="lg lg--sheet pf-lightbox" onClick={(e) => e.stopPropagation()}>
                <div className="pf-lightbox__head">
                  <div>
                    <p className="pf-kicker pf-kpi-modal__project">{project?.title || 'Project Media'}</p>
                    <p className="pf-lightbox__count">
                      {lightboxIdx + 1} / {lightboxItems.length}
                      {activeItem.caption ? ` · ${activeItem.caption}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="pf-kpi-modal__close"
                    aria-label="Close media viewer"
                    onClick={() => setLightboxIdx(null)}
                  >
                    <Icon name="x" className="ic" />
                  </button>
                </div>

                <div className="pf-lightbox__stage">
                  {activeItem.type === 'video' ? (
                    activeItem.parsedVideo?.kind === 'embed' ? (
                      <iframe
                        className="pf-lightbox__embed"
                        src={activeItem.parsedVideo.embedUrl}
                        title={activeItem.caption || 'Project video'}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        className="pf-lightbox__media"
                        src={activeItem.url}
                        controls
                        autoPlay
                        playsInline
                      />
                    )
                  ) : (
                    <img
                      className="pf-lightbox__media"
                      src={activeItem.url}
                      alt={activeItem.caption || 'Project photo'}
                    />
                  )}
                </div>

                {lightboxItems.length > 1 ? (
                  <div className="pf-lightbox__nav">
                    <button
                      type="button"
                      className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
                      onClick={() => setLightboxIdx((i) => (i - 1 + lightboxItems.length) % lightboxItems.length)}
                    >
                      <Icon name="chevron-left" className="ic" />
                      Previous
                    </button>
                    <button
                      type="button"
                      className="lg lg--capsule lg--interactive lg-btn pf-btn-ghost"
                      onClick={() => setLightboxIdx((i) => (i + 1) % lightboxItems.length)}
                    >
                      Next
                      <Icon name="chevron-right" className="ic" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
