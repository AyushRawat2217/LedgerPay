import * as auth from '../services/authService.js'
import { clearSession, setSession } from '../services/session.js'
import { success } from '../utils/response.js'

export async function register(request, response) {
  const user = await auth.register(request.input)
  setSession(response, user)
  response.status(201).json(success(auth.publicProfile(user), 'Account created.'))
}

export async function login(request, response) {
  const user = await auth.login(request.input)
  setSession(response, user)
  response.json(success(auth.publicProfile(user), 'Signed in.'))
}

export async function logout(request, response) {
  await auth.logout(request.user.id, request.user.sessionVersion)
  clearSession(response)
  response.json(success({}, 'Signed out.'))
}

export function me(request, response) {
  response.json(success(auth.publicProfile(request.user), 'Merchant profile retrieved.'))
}

export async function profile(request, response) {
  const updated = await auth.changeProfile(request.user.id, request.input)
  response.json(success(updated, 'Profile updated.'))
}

export async function password(request, response) {
  const user = await auth.changePassword(request.user, request.input)
  setSession(response, user)
  response.json(success(auth.publicProfile(user), 'Password updated.'))
}
