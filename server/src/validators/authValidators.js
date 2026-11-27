import { body } from 'express-validator'
import { hasNoNullBytes } from './listValidators.js'

const profile = [
  body('name').isString().bail().trim().isLength({ min: 2, max: 100 }).custom(hasNoNullBytes)
    .withMessage('Enter a name between 2 and 100 characters.'),
  body('businessName').isString().bail().trim().isLength({ min: 2, max: 120 }).custom(hasNoNullBytes)
    .withMessage('Enter a business name between 2 and 120 characters.')
]
const email = body('email').isString().bail().trim().isLength({ max: 254 }).bail()
  .isEmail().withMessage('Enter a valid email address.')
  .customSanitizer(value => value.toLowerCase())

function password(field, min = 1) {
  return body(field).isString().bail().custom(value => (
    value.length >= min && Buffer.byteLength(value, 'utf8') <= 72
  )).withMessage(min > 1
    ? `Use at least ${min} characters and at most 72 UTF-8 bytes.`
    : 'Enter a password of at most 72 UTF-8 bytes.')
}

const confirmPassword = body('confirmPassword')
  .custom((value, { req }) => value === req.body.password)
  .withMessage('The passwords do not match.')

export const registerRules = [...profile, email, password('password', 8), confirmPassword]
export const loginRules = [email, password('password')]
export const profileRules = profile
export const changePasswordRules = [password('currentPassword'), password('password', 8), confirmPassword]
