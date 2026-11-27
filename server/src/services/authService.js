import bcrypt from 'bcrypt'
import * as users from '../repositories/userRepository.js'
import { ApiError } from '../utils/ApiError.js'
import { env } from '../config/env.js'

const rounds = env.testing ? 4 : 12
const dummyPasswordHash = await bcrypt.hash('ledgerpay-missing-user-check', rounds)

export function publicProfile({ passwordHash: _passwordHash, sessionVersion: _sessionVersion, ...profile }) {
  return profile
}

export async function register({ password, ...profile }) {
  const user = await users.createUser({ ...profile, passwordHash: await bcrypt.hash(password, rounds) })
  if (!user) throw new ApiError(409, 'EMAIL_IN_USE', 'An account already uses this email.')
  return user
}

export async function login({ email, password }) {
  const user = await users.findUserByEmail(email)
  const matches = await bcrypt.compare(password, user?.passwordHash || dummyPasswordHash)
  if (!user || !matches) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'The email or password is incorrect.')
  }
  return user
}

export async function changePassword(user, { currentPassword, password }) {
  if (!await bcrypt.compare(currentPassword, user.passwordHash)) {
    throw new ApiError(400, 'INCORRECT_PASSWORD', 'The current password is incorrect.')
  }
  const updated = await users.updatePassword(user.id, {
    currentHash: user.passwordHash,
    passwordHash: await bcrypt.hash(password, rounds),
    sessionVersion: user.sessionVersion
  })
  if (!updated) throw new ApiError(409, 'SESSION_CHANGED', 'Your session changed. Sign in again.')
  return updated
}

export const changeProfile = users.updateProfile
export const logout = users.endSessions
