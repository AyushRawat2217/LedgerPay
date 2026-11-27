import { createHash } from 'node:crypto'
import { withTransaction } from '../config/db.js'
import { claimKey, findKey, storeResult } from '../repositories/idempotencyRepository.js'
import { ApiError } from '../utils/ApiError.js'

export function requestHash(operation, target, input) {
  const normalized = Object.fromEntries(Object.keys(input).sort().map(key => [key, input[key]]))
  return createHash('sha256').update(JSON.stringify([operation, target, normalized])).digest('hex')
}

export function runOperation({ userId, operation, key, target = null, input }, work) {
  return withTransaction(async client => {
    if (!key) return work(client)

    const hash = requestHash(operation, target, input)
    const claim = { userId, operation, key, hash }
    const id = await claimKey(client, claim)
    if (!id) {
      const stored = await findKey(client, claim)
      if (stored.hash !== hash) {
        throw new ApiError(409, 'IDEMPOTENCY_CONFLICT', 'This idempotency key was used with different request data.')
      }
      return { status: stored.status, body: stored.body, replayed: true }
    }

    await client.query('SAVEPOINT business_operation')
    let result
    try {
      result = await work(client)
    } catch (error) {
      if (!(error instanceof ApiError) || error.status >= 500) throw error
      await client.query('ROLLBACK TO SAVEPOINT business_operation')
      result = {
        status: error.status,
        body: { success: false, error: { code: error.code, message: error.message, details: error.details } }
      }
    }
    await storeResult(client, id, result)
    return result
  })
}
