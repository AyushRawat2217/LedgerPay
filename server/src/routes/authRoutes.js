import { Router } from 'express'
import * as auth from '../controllers/authController.js'
import { authenticate } from '../middleware/authenticate.js'
import { authRateLimit } from '../middleware/security.js'
import { validate } from '../middleware/validation.js'
import { changePasswordRules, loginRules, profileRules, registerRules } from '../validators/authValidators.js'

export const authRoutes = Router()

authRoutes.post('/register', authRateLimit, registerRules, validate, auth.register)
authRoutes.post('/login', authRateLimit, loginRules, validate, auth.login)
authRoutes.use(authenticate)
authRoutes.post('/logout', auth.logout)
authRoutes.get('/me', auth.me)
authRoutes.patch('/profile', profileRules, validate, auth.profile)
authRoutes.patch('/password', authRateLimit, changePasswordRules, validate, auth.password)
