export function parseVideoSource(rawUrl) {
  const url = String(rawUrl || '').trim()
  if (!url) return null

  // YouTube (watch, shorts, embed, youtu.be)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  )
  if (ytMatch) {
    return {
      kind: 'embed',
      provider: 'YouTube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      url,
    }
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch) {
    return {
      kind: 'embed',
      provider: 'Vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      url,
    }
  }

  // Loom
  const loomMatch = url.match(/loom\.com\/share\/([a-zA-Z0-9]+)/)
  if (loomMatch) {
    return {
      kind: 'embed',
      provider: 'Loom',
      embedUrl: `https://www.loom.com/embed/${loomMatch[1]}`,
      url,
    }
  }

  // Direct HTML5 video file (MP4, WebM, MOV, OGG)
  return {
    kind: 'file',
    provider: 'Video',
    url,
  }
}

export function isLikelyVideoUrl(rawUrl) {
  const url = String(rawUrl || '').trim()
  if (!url) return false
  if (/\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(url)) return true
  if (/(youtube\.com|youtu\.be|vimeo\.com|loom\.com\/share)/i.test(url)) return true
  return false
}

export function getProjectMediaSummary(project = {}) {
  const gallery = Array.isArray(project.mediaGallery)
    ? project.mediaGallery.filter((m) => m && String(m.url || '').trim())
    : []
  const photos = gallery.filter((m) => m.type !== 'video').length + (project.imageUrl ? 1 : 0)
  const videos = gallery.filter((m) => m.type === 'video').length + (project.videoUrl ? 1 : 0)
  return { photos, videos, gallery }
}
