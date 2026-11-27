import { ApiError } from '../utils/ApiError.js'

export const paymentStatuses = ['CREATED', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'PARTIALLY_REFUNDED', 'REFUNDED']
export const paymentMethods = ['CARD', 'UPI', 'NET_BANKING']
export const maximumAmountMinor = 100_000_000

export function validAmountMinor(amount) {
  return Number.isInteger(amount) && amount >= 1 && amount <= maximumAmountMinor
}

const transitions = {
  CREATED: ['PROCESSING'],
  PROCESSING: ['SUCCEEDED', 'FAILED'],
  SUCCEEDED: ['PARTIALLY_REFUNDED', 'REFUNDED'],
  PARTIALLY_REFUNDED: ['PARTIALLY_REFUNDED', 'REFUNDED']
}

export function canTransition(previous, next) {
  return Object.hasOwn(transitions, previous) && transitions[previous].includes(next)
}

export function requireTransition(previous, next, message) {
  if (!canTransition(previous, next)) throw new ApiError(409, 'INVALID_PAYMENT_STATUS', message)
}

export function remainingRefundable(payment) {
  return ['SUCCEEDED', 'PARTIALLY_REFUNDED'].includes(payment.status)
    ? payment.amountMinor - payment.refundedAmountMinor
    : 0
}
