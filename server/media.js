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

function validate({ contentType, size }) {
  if (!hasSupabaseWriteAccess()) {
    throw new Error('Supabase write access missing. Add SUPABASE_SECRET_KEY to the environment and restart.')
  }
  if (!allowedTypes.test(contentType)) {
    throw new Error(`Unsupported file type: ${contentType}`)
  }
  if (size > MAX_BYTES) {
    throw new Error('File is larger than 10 MB')
  }
}

function buildKey(fileName, folder) {
  const ext = path.extname(fileName).toLowerCase()
  const base = safeSegment(path.basename(fileName, ext)) || 'file'
  return `${safeSegment(folder) || 'uploads'}/${base}-${randomUUID().slice(0, 8)}${ext}`
}

export async function createSignedUpload({ fileName, contentType, size = 0, folder = 'uploads' }) {
  validate({ contentType, size })
  const key = buildKey(fileName, folder)
  const { data, error } = await getSupabase().storage.from(MEDIA_BUCKET).createSignedUploadUrl(key)
  if (error) throw new Error(`Supabase signed upload: ${error.message}`)
  return { bucket: MEDIA_BUCKET, path: data.path, token: data.token, url: getPublicMediaUrl(data.path) }
}

export async function uploadMedia({ fileName, contentType, buffer, folder = 'uploads', objectPath }) {
  validate({ contentType, size: buffer.length })
  const key = objectPath || buildKey(fileName, folder)

  const { error } = await getSupabase().storage.from(MEDIA_BUCKET).upload(key, buffer, {
    contentType,
    upsert: true,
    cacheControl: '31536000',
  })
  if (error) throw new Error(`Supabase upload: ${error.message}`)

  return { path: key, url: getPublicMediaUrl(key) }
}
