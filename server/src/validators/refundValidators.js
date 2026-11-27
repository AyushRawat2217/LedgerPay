import { body } from 'express-validator'
import { hasNoNullBytes, listRules, paymentFilter } from './listValidators.js'
import { amountRule, idempotencyKey, resourceId } from './paymentValidators.js'

export const listRefundRules = [...listRules, paymentFilter]
export const createRefundRules = [
  resourceId,
  idempotencyKey,
  amountRule,
  body('reason').isString().bail().trim().isLength({ min: 1, max: 500 }).custom(hasNoNullBytes)
    .withMessage('Enter a refund reason of up to 500 characters.')
]
