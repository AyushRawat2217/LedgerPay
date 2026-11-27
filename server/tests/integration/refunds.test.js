import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { migrate } from '../../database/migrate.js'
import { pool } from '../../src/config/db.js'
import { api, cleanupMerchants, createPayment, merchant } from './fixtures.js'

beforeAll(migrate)
afterAll(async () => {
  await cleanupMerchants()
  await pool.end()
})

async function refundablePayment() {
  const { cookie } = await merchant()
  const payment = await createPayment(cookie, { amountMinor: 1000 })
  await api('post', `/payments/${payment.id}/process`, cookie).send({ outcome: 'SUCCESS' }).expect(200)
  return { payment, cookie }
}

function refund(cookie, paymentId, amountMinor, key) {
  return api('post', `/payments/${paymentId}/refunds`, cookie, key)
    .send({ amountMinor, reason: 'Customer cancellation' })
}

it('issues a full refund, records the audit trail and isolates it by merchant', async () => {
  const { payment, cookie } = await refundablePayment()
  const response = await refund(cookie, payment.id, 1000, 'refund-full').expect(201)
  const replay = await refund(cookie, payment.id, 1000, 'refund-full').expect(201)
  expect(replay.body).toEqual(response.body)
  expect(response.body.data).toMatchObject({ remainingRefundableMinor: 0, paymentStatus: 'REFUNDED' })
  const detail = await api('get', `/payments/${payment.id}`, cookie).expect(200)
  expect(detail.body.data.transactions.map(transaction => transaction.type)).toEqual(['REFUND', 'PAYMENT_PROCESSING'])
  expect(detail.body.data.refundCount).toBe(1)
  const { cookie: other } = await merchant()
  await api('get', `/refunds/${response.body.data.id}`, other).expect(404)
  const list = await api('get', `/refunds?paymentId=${payment.id}`, other).expect(200)
  expect(list.body.data.total).toBe(0)
  await refund(cookie, payment.id, 1).expect(409)
})

it('tracks successive partial refunds and rejects amounts above the remaining balance', async () => {
  const { payment, cookie } = await refundablePayment()
  const first = await refund(cookie, payment.id, 200).expect(201)
  expect(first.body.data).toMatchObject({ remainingRefundableMinor: 800, paymentStatus: 'PARTIALLY_REFUNDED' })
  const second = await refund(cookie, payment.id, 300).expect(201)
  expect(second.body.data.remainingRefundableMinor).toBe(500)
  const excessive = await refund(cookie, payment.id, 501).expect(409)
  expect(excessive.body.error.code).toBe('REFUND_EXCEEDS_REMAINING')
  const last = await refund(cookie, payment.id, 500).expect(201)
  expect(last.body.data.paymentStatus).toBe('REFUNDED')
})

it('rejects refunds before successful processing', async () => {
  const { cookie } = await merchant()
  const payment = await createPayment(cookie)
  await refund(cookie, payment.id, 100).expect(409)
})

it('serializes concurrent refund attempts against the same balance', async () => {
  const { payment, cookie } = await refundablePayment()
  const blocker = await pool.connect()
  let requests
  try {
    await blocker.query('BEGIN')
    await blocker.query('SELECT id FROM payments WHERE id = $1 FOR UPDATE', [payment.id])
    requests = Promise.all([
      refund(cookie, payment.id, 700, 'concurrent-a'),
      refund(cookie, payment.id, 700, 'concurrent-b')
    ])
    await vi.waitFor(() => expect(pool.totalCount - pool.idleCount).toBeGreaterThanOrEqual(3))
  } finally {
    await blocker.query('ROLLBACK')
    blocker.release()
  }
  const replies = await requests
  expect(replies.map(response => response.status).sort()).toEqual([201, 409])
  const { rows } = await pool.query(`
    SELECT refunded_amount_minor AS refunded, (SELECT count(*)::integer FROM refunds WHERE payment_id = $1) AS count
    FROM payments WHERE id = $1
  `, [payment.id])
  expect(rows[0]).toEqual({ refunded: 700, count: 1 })
})
