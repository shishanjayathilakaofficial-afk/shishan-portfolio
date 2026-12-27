import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'
import IosSpinner from './IosSpinner'
import { parseVideoSource } from '../lib/media'

function GalleryThumb({ item, projectTitle }) {
  const [loaded, setLoaded] = useState(item.type === 'video' && item.parsedVideo?.kind === 'embed')

  if (item.type === 'video') {
    if (item.parsedVideo?.kind === 'embed') {
      return (
        <div className="pf-media-card__embed-placeholder">
          <span className="pf-media-card__play">
            <Icon name="play" className="ic" />
          </span>
          <span>{item.parsedVideo.provider} Video</span>
        </div>
      )
    }
    return (
      <>
        {!loaded ? (
          <div className="pf-media-buffer">
            <IosSpinner size="sm" />
          </div>
        ) : null}
        <video
          src={item.url}
          muted
          playsInline
          preload="metadata"
          className={loaded ? 'is-loaded' : ''}
          onLoadedData={() => setLoaded(true)}
          onCanPlay={() => setLoaded(true)}
        />
        <span className="pf-media-card__play-overlay">
          <Icon name="play" className="ic" />
        </span>
      </>
    )
  }

  return (
    <>
      {!loaded ? (
        <div className="pf-media-buffer">
          <IosSpinner size="sm" />
        </div>
      ) : null}
      <img
        src={item.url}
        alt={item.caption || `${projectTitle || 'Project'} photo`}
        loading="lazy"
        decoding="async"
        className={loaded ? 'is-loaded' : ''}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </>
  )
}

export default function ProjectMediaGallery({ project }) {
  const [lightboxIdx, setLightboxIdx] = useState(null)
  const [primaryBuffering, setPrimaryBuffering] = useState(false)
  const [stageBuffering, setStageBuffering] = useState(false)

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
    setPrimaryBuffering(Boolean(primaryVideo))
  }, [project?.videoUrl, primaryVideo?.kind])

  useEffect(() => {
    setStageBuffering(Boolean(activeItem))
  }, [lightboxIdx, activeItem?.url])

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
            {primaryBuffering ? (
              <div className="pf-media-buffer pf-media-buffer--hud">
                <span className="pf-media-buffer__pill">
                  <IosSpinner size="sm" />
                  <span>Buffering video…</span>
                </span>
              </div>
            ) : null}
            {primaryVideo.kind === 'embed' ? (
              <iframe
                src={primaryVideo.embedUrl}
                title={`${project?.title || 'Project'} demo video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onLoad={() => setPrimaryBuffering(false)}
              />
            ) : (
              <video
                src={primaryVideo.url}
                poster={project?.imageUrl || undefined}
                controls
                playsInline
                preload="metadata"
                onLoadStart={() => setPrimaryBuffering(true)}
                onWaiting={() => setPrimaryBuffering(true)}
                onCanPlay={() => setPrimaryBuffering(false)}
                onPlaying={() => setPrimaryBuffering(false)}
                onLoadedData={() => setPrimaryBuffering(false)}
                onError={() => setPrimaryBuffering(false)}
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
                  <GalleryThumb item={item} projectTitle={project?.title} />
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
                  {stageBuffering ? (
                    <div className="pf-media-buffer pf-media-buffer--hud">
                      <span className="pf-media-buffer__pill">
                        <IosSpinner size="sm" />
                        <span>{activeItem.type === 'video' ? 'Buffering video…' : 'Loading photo…'}</span>
                      </span>
                    </div>
                  ) : null}
                  {activeItem.type === 'video' ? (
                    activeItem.parsedVideo?.kind === 'embed' ? (
                      <iframe
                        className="pf-lightbox__embed"
                        src={activeItem.parsedVideo.embedUrl}
                        title={activeItem.caption || 'Project video'}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        onLoad={() => setStageBuffering(false)}
                      />
                    ) : (
                      <video
                        className="pf-lightbox__media"
                        src={activeItem.url}
                        controls
                        autoPlay
                        playsInline
                        onWaiting={() => setStageBuffering(true)}
                        onCanPlay={() => setStageBuffering(false)}
                        onPlaying={() => setStageBuffering(false)}
                        onLoadedData={() => setStageBuffering(false)}
                        onError={() => setStageBuffering(false)}
                      />
                    )
                  ) : (
                    <img
                      className="pf-lightbox__media"
                      src={activeItem.url}
                      alt={activeItem.caption || 'Project photo'}
                      onLoad={() => setStageBuffering(false)}
                      onError={() => setStageBuffering(false)}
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
