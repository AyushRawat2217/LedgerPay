import { Router } from 'express'
import * as transactions from '../controllers/transactionController.js'
import { authenticate } from '../middleware/authenticate.js'
import { validate } from '../middleware/validation.js'
import { validateDateRange } from '../validators/listValidators.js'
import { resourceId } from '../validators/paymentValidators.js'
import { listTransactionRules } from '../validators/transactionValidators.js'

export const transactionRoutes = Router()

transactionRoutes.use(authenticate)
transactionRoutes.get('/', listTransactionRules, validate, validateDateRange, transactions.list)
transactionRoutes.get('/export', listTransactionRules, validate, validateDateRange, transactions.exportCsv)
transactionRoutes.get('/:id', resourceId, validate, transactions.detail)
