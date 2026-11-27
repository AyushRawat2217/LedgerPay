import { Router } from 'express'
import * as refunds from '../controllers/refundController.js'
import { authenticate } from '../middleware/authenticate.js'
import { validate } from '../middleware/validation.js'
import { validateDateRange } from '../validators/listValidators.js'
import { resourceId } from '../validators/paymentValidators.js'
import { listRefundRules } from '../validators/refundValidators.js'

export const refundRoutes = Router()

refundRoutes.use(authenticate)
refundRoutes.get('/', listRefundRules, validate, validateDateRange, refunds.list)
refundRoutes.get('/:id', resourceId, validate, refunds.detail)
