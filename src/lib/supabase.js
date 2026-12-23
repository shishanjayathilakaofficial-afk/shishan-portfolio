import { createClient } from '@supabase/supabase-js'

export const MEDIA_BUCKET = 'portfolio-media'

const viteEnv = import.meta.env || {}
const nodeEnv = globalThis.process?.env || {}

function readEnv(name) {
  return viteEnv[name] || nodeEnv[name] || ''
}

let client = null

export function getSupabaseConfig() {
  return {
    url: readEnv('VITE_SUPABASE_URL'),
    publishableKey: readEnv('VITE_SUPABASE_PUBLISHABLE_KEY'),
    // Server-only. Never prefix with VITE_ or it ships to the browser bundle.
    secretKey: nodeEnv.SUPABASE_SECRET_KEY || '',
  }
}

export function isSupabaseConfigured() {
  const { url, publishableKey, secretKey } = getSupabaseConfig()
  return Boolean(url && (secretKey || publishableKey))
}

export function hasSupabaseWriteAccess() {
  return Boolean(getSupabaseConfig().secretKey)
}

export function getSupabase() {
  if (client) return client
  const { url, publishableKey, secretKey } = getSupabaseConfig()
  if (!url || !(secretKey || publishableKey)) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env')
  }
  client = createClient(url, secretKey || publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}

export function getPublicMediaUrl(path) {
  return getSupabase().storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}
