import { query } from 'express-validator'
import { ApiError } from '../utils/ApiError.js'

export const hasNoNullBytes = value => !value.includes(String.fromCharCode(0))

export const dateRules = ['from', 'to'].map(field => query(field).optional()
  .isString().bail().matches(/^(?!0000)\d{4}-\d{2}-\d{2}$/).bail().isISO8601({ strict: true })
  .withMessage('Use a valid date in YYYY-MM-DD format.'))

export const paymentFilter = query('paymentId').optional().isString().bail().isUUID()

export const listRules = [
  ...dateRules,
  query('page').optional().isString().bail().isInt({ min: 1, max: 100000 }).toInt(),
  query('limit').optional().isString().bail().isInt({ min: 1, max: 100 }).toInt(),
  query('sort').optional().isString().bail().isIn(['asc', 'desc']),
  query('search').optional().isString().bail().trim().isLength({ max: 254 }).custom(hasNoNullBytes)
]

export function validateDateRange(request, _response, next) {
  const { from, to } = request.input
  if (from && to && from > to) {
    return next(new ApiError(400, 'INVALID_DATE_RANGE', 'The start date must precede the end date.'))
  }
  next()
}
