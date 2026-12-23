import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { hasSupabaseWriteAccess, isSupabaseConfigured } from '../src/lib/supabase.js'
import { uploadMedia } from './media.js'
import { readLocalContent, writeContent } from './store.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const publicDir = path.join(__dirname, '..', 'public')

const mimeByExt = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
}

const uploaded = new Map()

async function uploadLocal(localUrl) {
  if (uploaded.has(localUrl)) return uploaded.get(localUrl)
  const filePath = path.join(publicDir, localUrl.replace(/^\//, ''))
  if (!fs.existsSync(filePath)) {
    console.warn(`  skip (missing file): ${localUrl}`)
    uploaded.set(localUrl, localUrl)
    return localUrl
  }
  const ext = path.extname(filePath).toLowerCase()
  const { url } = await uploadMedia({
    fileName: path.basename(filePath),
    contentType: mimeByExt[ext] || 'application/octet-stream',
    buffer: fs.readFileSync(filePath),
    objectPath: `site/${path.basename(filePath)}`,
  })
  console.log(`  uploaded ${localUrl} -> ${url}`)
  uploaded.set(localUrl, url)
  return url
}

async function replaceLocalUrls(value) {
  if (Array.isArray(value)) return Promise.all(value.map(replaceLocalUrls))
  if (value && typeof value === 'object') {
    const entries = await Promise.all(
      Object.entries(value).map(async ([key, v]) => [key, await replaceLocalUrls(v)]),
    )
    return Object.fromEntries(entries)
  }
  if (typeof value === 'string' && /^\/(images|uploads|files)\//.test(value)) {
    return uploadLocal(value)
  }
  return value
}

async function main() {
  if (!isSupabaseConfigured() || !hasSupabaseWriteAccess()) {
    console.error('Set VITE_SUPABASE_URL and SUPABASE_SECRET_KEY in .env first.')
    process.exit(1)
  }

  console.log('Reading local content...')
  const local = readLocalContent()
  local.profile.photoUrl ||= '/images/portrait.png'
  local.profile.backdropUrl ||= '/images/gel-fluid.jpg'

  console.log('Uploading images to Supabase Storage...')
  const content = await replaceLocalUrls(local)

  console.log('Writing content to Supabase tables...')
  await writeContent(content)

  console.log('Done. Supabase now holds all portfolio data and images.')
}

main().catch((err) => {
  console.error(err.message || err)
  process.exit(1)
})
