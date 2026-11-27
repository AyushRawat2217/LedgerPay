import { Router } from 'express'
import { checkDatabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'
import { success } from '../utils/response.js'

export const systemRoutes = Router()

systemRoutes.get('/health', async (_request, response) => {
  try {
    await checkDatabase()
  } catch {
    throw new ApiError(503, 'DATABASE_UNAVAILABLE', 'PostgreSQL is unavailable.')
  }
  response.json(success({ status: 'ok', database: 'connected' }, 'LedgerPay is ready.'))
})
