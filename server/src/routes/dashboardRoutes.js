import { Router } from 'express'
import * as dashboard from '../controllers/dashboardController.js'
import { authenticate } from '../middleware/authenticate.js'
import { validate } from '../middleware/validation.js'
import { dateRules, validateDateRange } from '../validators/listValidators.js'

export const dashboardRoutes = Router()

dashboardRoutes.use(authenticate)
dashboardRoutes.get('/summary', dateRules, validate, validateDateRange, dashboard.summary)
dashboardRoutes.get('/activity', dateRules, validate, validateDateRange, dashboard.activity)
