import { withTransaction } from '../config/db.js'
import { listRefunds } from '../repositories/refundRepository.js'
import * as payments from '../repositories/paymentRepository.js'
import { addTransaction, listTransactions } from '../repositories/transactionRepository.js'
import { ApiError } from '../utils/ApiError.js'
import { success } from '../utils/response.js'
import { runOperation } from './idempotencyService.js'
import { requireTransition } from './paymentRules.js'

export async function requirePayment(userId, id, client, lock = false) {
  const payment = await payments.findPayment(userId, id, client, lock)
  if (!payment) throw new ApiError(404, 'PAYMENT_NOT_FOUND', 'Payment not found.')
  return payment
}

export function createPayment(userId, key, input) {
  const normalized = { currency: 'INR', description: '', ...input }
  return runOperation({ userId, key, operation: 'PAYMENT_CREATE', input: normalized }, async client => {
    const payment = await payments.createPayment(client, userId, normalized)
    await payments.addEvent(client, payment.id, null, 'CREATED', 'CREATED')
    return { status: 201, body: success(payment, 'Payment created.') }
  })
}

export function processPayment(userId, key, id, { outcome }) {
  return runOperation({ userId, key, operation: 'PAYMENT_PROCESS', target: id, input: { outcome } }, async client => {
    const payment = await requirePayment(userId, id, client, true)
    requireTransition(payment.status, 'PROCESSING', 'Only created payments can be processed.')

    await payments.updatePayment(client, id, 'PROCESSING')
    await payments.addEvent(client, id, payment.status, 'PROCESSING', 'PROCESSING_STARTED')

    const status = outcome === 'SUCCESS' ? 'SUCCEEDED' : 'FAILED'
    requireTransition('PROCESSING', status, 'Invalid processing outcome.')
    const updated = await payments.updatePayment(client, id, status)
    await addTransaction(client, {
      paymentId: id,
      type: 'PAYMENT_PROCESSING',
      amountMinor: payment.amountMinor,
      status,
      failureReason: status === 'FAILED' ? 'Simulated payment decline' : null
    })
    await payments.addEvent(client, id, 'PROCESSING', status, 'PROCESSING_COMPLETED')
    return { status: 200, body: success(updated, 'Payment processing completed.') }
  })
}

export const listPayments = payments.listPayments

export function getPayment(userId, id) {
  return withTransaction(async client => {
    await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
    const payment = await requirePayment(userId, id, client)
    const options = { paymentId: id, limit: 100 }
    const transactions = await listTransactions(userId, options, client)
    const refunds = await listRefunds(userId, options, client)
    return {
      ...payment,
      transactions: transactions.items,
      refunds: refunds.items,
      transactionCount: transactions.total,
      refundCount: refunds.total
    }
  })
}

export async function getEvents(userId, id) {
  await requirePayment(userId, id)
  return payments.listEvents(userId, id)
}
