import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const durationSeconds = 30 * 60
const issuer = 'ledgerpay'
const algorithms = ['HS256']
const cookieName = env.production ? '__Host-ledgerpay' : 'ledgerpay_session'
const cookieOptions = { httpOnly: true, secure: env.production, sameSite: 'lax', path: '/' }

export function setSession(response, user) {
  const token = jwt.sign({ version: user.sessionVersion }, env.jwtSecret, {
    algorithm: algorithms[0],
    expiresIn: durationSeconds,
    issuer,
    subject: user.id
  })
  response.cookie(cookieName, token, { ...cookieOptions, maxAge: durationSeconds * 1000 })
}

export function clearSession(response) {
  response.clearCookie(cookieName, cookieOptions)
}

export function readSession(request) {
  const token = request.cookies[cookieName]
  if (!token) return null
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms, issuer })
  } catch {
    return null
  }
}
