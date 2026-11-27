import { ApiError } from '../utils/ApiError.js'
import { env } from '../config/env.js'

export function notFound(_request, _response, next) {
  next(new ApiError(404, 'NOT_FOUND', 'This endpoint does not exist.'))
}

export function handleError(error, request, response, next) {
  if (response.headersSent) return next(error)

  let apiError = error
  if (error.type === 'entity.parse.failed') {
    apiError = new ApiError(400, 'INVALID_JSON', 'The request body must contain valid JSON.')
  } else if (error.type === 'entity.too.large') {
    apiError = new ApiError(413, 'BODY_TOO_LARGE', 'The request body exceeds 32 KB.')
  } else if (!(error instanceof ApiError)) {
    if (!env.testing) console.error(request.id, error)
    apiError = new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.')
  }

  const { status, code, message, details } = apiError
  response.status(status).json({ success: false, error: { code, message, details } })
}
