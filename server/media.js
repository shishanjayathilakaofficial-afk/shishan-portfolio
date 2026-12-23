import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { getPublicMediaUrl, getSupabase, hasSupabaseWriteAccess, MEDIA_BUCKET } from '../src/lib/supabase.js'

const MAX_BYTES = 10 * 1024 * 1024
const allowedTypes = /^(image\/(png|jpe?g|webp|gif|svg\+xml|avif)|application\/pdf)$/

function safeSegment(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function uploadMedia({ fileName, contentType, buffer, folder = 'uploads', objectPath }) {
  if (!hasSupabaseWriteAccess()) {
    throw new Error('Supabase write access missing. Add SUPABASE_SECRET_KEY to .env and restart the server.')
  }
  if (!allowedTypes.test(contentType)) {
    throw new Error(`Unsupported file type: ${contentType}`)
  }
  if (buffer.length > MAX_BYTES) {
    throw new Error('File is larger than 10 MB')
  }

  const ext = path.extname(fileName).toLowerCase()
  const base = safeSegment(path.basename(fileName, ext)) || 'file'
  const key = objectPath || `${safeSegment(folder) || 'uploads'}/${base}-${randomUUID().slice(0, 8)}${ext}`

  const { error } = await getSupabase().storage.from(MEDIA_BUCKET).upload(key, buffer, {
    contentType,
    upsert: true,
    cacheControl: '31536000',
  })
  if (error) throw new Error(`Supabase upload: ${error.message}`)

  return { path: key, url: getPublicMediaUrl(key) }
}
