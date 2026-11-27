import { matchedData, validationResult } from 'express-validator'
import { ApiError } from '../utils/ApiError.js'

export function validate(request, _response, next) {
  const errors = validationResult(request)
  if (!errors.isEmpty()) {
    const details = errors.array({ onlyFirstError: true }).map(error => ({
      field: error.path,
      message: error.msg
    }))
    return next(new ApiError(400, 'VALIDATION_ERROR', details[0].message, details))
  }
  request.input = matchedData(request)
  next()
}
