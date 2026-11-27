import { randomUUID } from 'node:crypto'
import { env } from '../config/env.js'

export function requestInfo(request, response, next) {
  request.id = randomUUID()
  response.set('X-Request-Id', request.id)

  if (!env.testing) {
    const startedAt = performance.now()
    response.on('finish', () => {
      const duration = Math.round(performance.now() - startedAt)
      console.info(request.id, request.method, request.path, response.statusCode, `${duration}ms`)
    })
  }
  next()
}
