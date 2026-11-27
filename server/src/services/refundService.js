import { addEvent, updatePayment } from '../repositories/paymentRepository.js'
import { createRefund, findRefund, listRefunds } from '../repositories/refundRepository.js'
import { addTransaction } from '../repositories/transactionRepository.js'
import { ApiError } from '../utils/ApiError.js'
import { success } from '../utils/response.js'
import { runOperation } from './idempotencyService.js'
import { remainingRefundable, requireTransition, validAmountMinor } from './paymentRules.js'
import { requirePayment } from './paymentService.js'

export function refundStatus(payment, amountMinor) {
  if (!validAmountMinor(amountMinor)) {
    throw new ApiError(400, 'INVALID_REFUND_AMOUNT', 'Enter a valid refund amount in whole paise.')
  }
  const remaining = remainingRefundable(payment)
  requireTransition(payment.status, 'REFUNDED', 'Only successful payments with an outstanding balance can be refunded.')
  if (amountMinor > remaining) {
    throw new ApiError(409, 'REFUND_EXCEEDS_REMAINING', 'The refund exceeds the remaining refundable amount.')
  }
  return amountMinor === remaining ? 'REFUNDED' : 'PARTIALLY_REFUNDED'
}

export function issueRefund(userId, key, paymentId, input) {
  const { amountMinor, reason } = input
  return runOperation({ userId, key, operation: 'REFUND_CREATE', target: paymentId, input }, async client => {
    const payment = await requirePayment(userId, paymentId, client, true)
    const status = refundStatus(payment, amountMinor)
    const refund = await createRefund(client, paymentId, amountMinor, reason)
    const updated = await updatePayment(client, paymentId, status, payment.refundedAmountMinor + amountMinor)
    await addTransaction(client, {
      paymentId, refundId: refund.id, type: 'REFUND', amountMinor, status: 'SUCCEEDED'
    })
    await addEvent(client, paymentId, payment.status, status, 'REFUND_ISSUED')
    return {
      status: 201,
      body: success({
        ...refund,
        currency: payment.currency,
        paymentStatus: updated.status,
        remainingRefundableMinor: updated.remainingRefundableMinor
      }, 'Refund issued.')
    }
  })
}

export { listRefunds }

export async function getRefund(userId, id) {
  const refund = await findRefund(userId, id)
  if (!refund) throw new ApiError(404, 'REFUND_NOT_FOUND', 'Refund not found.')
  return refund
}
