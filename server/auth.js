import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const username = process.env.ADMIN_USERNAME || 'Admin'
const password = process.env.ADMIN_PASSWORD || 'Admin1224@'
const secret = process.env.JWT_SECRET || 'sj-portfolio-jwt-secret-change-in-production'
const expiresIn = process.env.JWT_EXPIRES_IN || '12h'

let passwordHash = null

export async function ensureAdminHash() {
  if (!passwordHash) {
    passwordHash = await bcrypt.hash(password, 10)
  }
  return passwordHash
}

export async function validateLogin(inputUser, inputPass) {
  await ensureAdminHash()
  if (inputUser !== username) return false
  return bcrypt.compare(inputPass, passwordHash)
}

export function signToken(payload = {}) {
  return jwt.sign({ role: 'admin', sub: username, ...payload }, secret, { expiresIn })
}

export function verifyToken(token) {
  return jwt.verify(token, secret)
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  try {
    req.user = verifyToken(token)
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
