import { query } from 'express-validator'
import { listRules, paymentFilter } from './listValidators.js'

export const listTransactionRules = [
  ...listRules,
  paymentFilter,
  query('type').optional().isString().bail().isIn(['PAYMENT_PROCESSING', 'REFUND']),
  query('status').optional().isString().bail().isIn(['SUCCEEDED', 'FAILED'])
]
