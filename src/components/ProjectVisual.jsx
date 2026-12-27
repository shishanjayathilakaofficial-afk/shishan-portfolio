import { useEffect, useState } from 'react'
import Icon from './Icon'
import IosSpinner from './IosSpinner'
import { getProjectMediaSummary, parseVideoSource } from '../lib/media'

function inferPipeline(project) {
  if (Array.isArray(project.architecture) && project.architecture.length >= 2) {
    return project.architecture.slice(0, 4)
  }
  const text = `${project.title || ''} ${project.category || ''} ${project.description || ''}`.toLowerCase()
  if (text.includes('vision') || text.includes('camera') || text.includes('defect')) {
    return ['Vision Cam', 'Inference', 'PLC Reject', 'HMI']
  }
  if (text.includes('modbus')) {
    return ['Field Devices', 'Modbus TCP', 'Register Map', 'Live UI']
  }
  if (text.includes('opc')) {
    return ['OT Server', 'OPC UA', 'Edge Bridge', 'Cloud / MQTT']
  }
  if (text.includes('mqtt') || text.includes('iiot') || text.includes('scada')) {
    return ['PLC / Assets', 'Edge Gateway', 'MQTT Broker', 'SCADA Portal']
  }
  return ['OT Field Layer', 'Edge Logic', 'IT API', 'Operator View']
}

function inferIcon(project, fallback) {
  if (project.icon) return project.icon
  const text = `${project.title || ''} ${project.category || ''} ${project.description || ''}`.toLowerCase()
  if (text.includes('vision') || text.includes('camera') || text.includes('defect')) return 'search'
  if (text.includes('modbus')) return 'plug'
  if (text.includes('opc') || text.includes('bridge')) return 'server'
  if (text.includes('scada') || text.includes('portal')) return 'gauge'
  if (text.includes('mqtt') || text.includes('pulse') || text.includes('iiot')) return 'signal'
  return fallback
}

export default function ProjectVisual({
  project,
  iconName,
  kind = 'corporate',
  showKindBadge = false,
  compact = false,
}) {
  const hasImage = Boolean(project.imageUrl)
  const parsedVideo = parseVideoSource(project.videoUrl)
  const hasDirectVideoPreview = !hasImage && parsedVideo?.kind === 'file'
  const mediaSummary = getProjectMediaSummary(project)
  const nodes = inferPipeline(project)
  const resolvedIcon = inferIcon(project, iconName)
  const isNda = kind === 'corporate' && project.ndaProtected !== false

  const [imgReady, setImgReady] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)
  const [videoBuffering, setVideoBuffering] = useState(hasDirectVideoPreview)

  useEffect(() => {
    setImgReady(false)
    setImgFailed(false)
  }, [project.imageUrl])

  useEffect(() => {
    setVideoBuffering(hasDirectVideoPreview)
  }, [hasDirectVideoPreview, parsedVideo?.url])

  const showPhoto = hasImage && !imgFailed
  const showBuffering = (showPhoto && !imgReady) || (hasDirectVideoPreview && videoBuffering)

  return (
    <div
      className={`pf-project__media ${
        showPhoto || hasDirectVideoPreview ? 'pf-project__media--photo' : 'pf-project__media--schematic'
      } ${compact ? 'pf-project__media--compact' : ''}`}
      aria-hidden="true"
    >
      {showPhoto ? (
        <img
          className={`pf-project__photo-img ${imgReady ? 'is-loaded' : ''}`}
          src={project.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={() => setImgReady(true)}
          onError={() => setImgFailed(true)}
        />
      ) : null}

      {hasDirectVideoPreview ? (
        <video
          className={`pf-project__video-bg ${videoBuffering ? '' : 'is-loaded'}`}
          src={parsedVideo.url}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          onWaiting={() => setVideoBuffering(true)}
          onCanPlay={() => setVideoBuffering(false)}
          onPlaying={() => setVideoBuffering(false)}
          onLoadedData={() => setVideoBuffering(false)}
        />
      ) : null}

      {showBuffering ? (
        <div className="pf-media-buffer pf-media-buffer--card">
          <IosSpinner size="sm" />
        </div>
      ) : null}

      {!showPhoto && !hasDirectVideoPreview ? (
        <div className="pf-schematic">
          <div className="pf-schematic__grid" />
          <div className="pf-schematic__center">
            <span className="pf-schematic__emblem">
              <Icon name={resolvedIcon} className="ic" />
            </span>
          </div>
          <div className="pf-schematic__flow">
            {nodes.map((node, index) => (
              <span key={`${node}-${index}`} className="pf-schematic__step">
                <span className="pf-schematic__node">{node}</span>
                {index < nodes.length - 1 ? <span className="pf-schematic__arrow">→</span> : null}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <span className="pf-project__chip">
        <Icon name={resolvedIcon} className="ic pf-project__chip-ic" />
        <span>{project.category || (kind === 'mini' ? 'Mini Project' : 'Engineering')}</span>
      </span>

      {mediaSummary.videos > 0 ? (
        <span className="pf-project__video-badge" title="Includes project demo video">
          <Icon name="play" className="ic" />
          <span>{mediaSummary.videos > 1 ? `${mediaSummary.videos} Videos` : 'Video'}</span>
        </span>
      ) : null}

      {showKindBadge ? (
        <span className={`pf-project__kind pf-project__kind--${kind}`}>
          {kind === 'mini' ? 'Mini Project' : 'Corporate'}
        </span>
      ) : isNda ? (
        <span className="pf-project__nda" title="Client plant details abstracted under industrial NDA">
          <Icon name="shield" className="ic" />
          <span>NDA-Safe</span>
        </span>
      ) : null}
    </div>
  )
}
