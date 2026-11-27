import { rateLimit } from 'express-rate-limit'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

function rateLimiter(windowMs, limit) {
  return rateLimit({
    windowMs,
    limit: env.testing ? 1000 : limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_request, _response, next) => {
      next(new ApiError(429, 'RATE_LIMITED', 'Too many requests. Please try again later.'))
    }
  })
}

export const apiRateLimit = rateLimiter(60_000, 300)
export const authRateLimit = rateLimiter(15 * 60_000, 30)

export function protectFromCsrf(request, _response, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return next()

  const origin = request.get('Origin')
  if (
    (origin && origin !== env.appOrigin) ||
    request.get('Sec-Fetch-Site') === 'cross-site' ||
    request.get('X-LedgerPay-Request') !== '1'
  ) {
    return next(new ApiError(403, 'CSRF_REJECTED', 'The request did not pass the origin check.'))
  }
  next()
}
