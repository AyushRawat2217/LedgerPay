import { body, header, param, query } from 'express-validator'
import { paymentMethods, paymentStatuses, validAmountMinor } from '../services/paymentRules.js'
import { hasNoNullBytes, listRules } from './listValidators.js'

export const resourceId = param('id').isUUID().withMessage('Enter a valid resource ID.').toLowerCase()

export const idempotencyKey = header('Idempotency-Key').optional().isString().bail().trim()
  .matches(/^[\x21-\x7e]{1,128}$/).withMessage('Use an idempotency key of 1–128 printable characters without spaces.')

export const amountRule = body('amountMinor').custom(validAmountMinor)
  .withMessage('Enter a whole number of paise between 1 and 100000000.')

export const createPaymentRules = [
  idempotencyKey,
  amountRule,
  body('customerEmail').isString().bail().trim().isLength({ max: 254 }).bail()
    .isEmail().withMessage('Enter a valid customer email.').toLowerCase(),
  body('description').optional().isString().bail().trim().isLength({ max: 500 }).custom(hasNoNullBytes),
  body('currency').optional().isString().bail().isIn(['INR']).withMessage('Only INR is supported.'),
  body('paymentMethod').isString().bail().isIn(paymentMethods).withMessage('Choose CARD, UPI or NET_BANKING.')
]

export const processPaymentRules = [
  resourceId,
  idempotencyKey,
  body('outcome').isString().bail().isIn(['SUCCESS', 'FAILURE']).withMessage('Choose SUCCESS or FAILURE.')
]

export const listPaymentRules = [...listRules, query('status').optional().isString().bail().isIn(paymentStatuses)]
