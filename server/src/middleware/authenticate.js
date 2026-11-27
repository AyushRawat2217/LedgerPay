import { findUserById } from '../repositories/userRepository.js'
import { readSession } from '../services/session.js'
import { ApiError } from '../utils/ApiError.js'

export async function authenticate(request, _response, next) {
  const session = readSession(request)
  const user = session ? await findUserById(session.sub) : null
  if (!user || user.sessionVersion !== session.version) {
    throw new ApiError(401, 'AUTH_REQUIRED', 'Sign in to access this resource.')
  }
  request.user = user
  next()
}
