import { Router } from 'express'
import * as payments from '../controllers/paymentController.js'
import { create as createRefund } from '../controllers/refundController.js'
import { createRefundRules } from '../validators/refundValidators.js'
import { authenticate } from '../middleware/authenticate.js'
import { validate } from '../middleware/validation.js'
import { validateDateRange } from '../validators/listValidators.js'
import { createPaymentRules, listPaymentRules, processPaymentRules, resourceId } from '../validators/paymentValidators.js'

export const paymentRoutes = Router()

paymentRoutes.use(authenticate)
paymentRoutes.post('/', createPaymentRules, validate, payments.create)
paymentRoutes.get('/', listPaymentRules, validate, validateDateRange, payments.list)
paymentRoutes.get('/:id', resourceId, validate, payments.detail)
paymentRoutes.post('/:id/process', processPaymentRules, validate, payments.process)
paymentRoutes.get('/:id/events', resourceId, validate, payments.events)
paymentRoutes.post('/:id/refunds', createRefundRules, validate, createRefund)
