import { afterAll, beforeAll, expect, it } from 'vitest'
import { migrate } from '../../database/migrate.js'
import { pool } from '../../src/config/db.js'
import { api, cleanupMerchants, createPayment, merchant, paymentInput } from './fixtures.js'

beforeAll(migrate)
afterAll(async () => {
  await cleanupMerchants()
  await pool.end()
})

it('creates, filters, paginates and protects merchant payments', async () => {
  const owner = await merchant()
  const other = await merchant()
  const payment = await createPayment(owner.cookie, { user_id: other.id })
  expect(payment).toMatchObject({ ...paymentInput, status: 'CREATED', currency: 'INR' })
  await api('post', '/payments', owner.cookie).send({ ...paymentInput, amountMinor: 1.5 }).expect(400)
  await api('get', `/payments/${payment.id}`, other.cookie).expect(404)
  await api('get', `/payments/${payment.id}/events`, other.cookie).expect(404)
  const results = await api('get', '/payments?search=CUSTOMER&status=CREATED&limit=1&sort=asc', owner.cookie).expect(200)
  expect(results.body.data.items.map(item => item.id)).toEqual([payment.id])
  const empty = await api('get', '/payments?page=2&limit=1', owner.cookie).expect(200)
  expect(empty.body.data).toMatchObject({ total: 1, items: [] })
  await api('get', '/payments?from=2026-07-01&to=2026-06-30', owner.cookie).expect(400)
  await api('get', '/payments?from=0000-01-01', owner.cookie).expect(400)
  await api('get', '/payments?search=%00customer', owner.cookie).expect(400)
})

it('replays normalized requests, conflicts on changed input and scopes keys by merchant', async () => {
  const owner = await merchant()
  const other = await merchant()
  const key = 'shared-key'
  const first = await api('post', '/payments', owner.cookie, key).send(paymentInput).expect(201)
  const replay = await api('post', '/payments', owner.cookie, key)
    .send({ ...paymentInput, customerEmail: ' CUSTOMER@example.test ', currency: 'INR', description: ' ' }).expect(201)

  expect(replay.body).toEqual(first.body)
  expect(replay.headers['idempotency-replayed']).toBe('true')
  const conflict = await api('post', '/payments', owner.cookie, key)
    .send({ ...paymentInput, amountMinor: 1 }).expect(409)
  expect(conflict.body.error.code).toBe('IDEMPOTENCY_CONFLICT')
  const independent = await api('post', '/payments', other.cookie, key).send(paymentInput).expect(201)
  expect(independent.body.data.id).not.toBe(first.body.data.id)
})

it('creates a single payment for simultaneous requests with the same key', async () => {
  const { id, cookie } = await merchant()
  const results = await Promise.all([1, 2].map(() =>
    api('post', '/payments', cookie, 'concurrent-create').send(paymentInput).expect(201)
  ))
  expect(results[0].body).toEqual(results[1].body)
  expect(results.filter(result => result.headers['idempotency-replayed'] === 'true')).toHaveLength(1)
  const { rows } = await pool.query('SELECT count(*)::integer AS count FROM payments WHERE user_id = $1', [id])
  expect(rows[0].count).toBe(1)
})

it.each([['SUCCESS', 'SUCCEEDED'], ['FAILURE', 'FAILED']])(
  'records %s processing and its lifecycle events',
  async (outcome, status) => {
    const { cookie } = await merchant()
    const payment = await createPayment(cookie)
    const route = `/payments/${payment.id}`
    const first = await api('post', `${route}/process`, cookie, 'process-key').send({ outcome }).expect(200)
    const replay = await api('post', `${route}/process`, cookie, 'process-key').send({ outcome }).expect(200)
    expect(first.body.data.status).toBe(status)
    expect(replay.body).toEqual(first.body)
    await api('post', `${route}/process`, cookie, 'different-key').send({ outcome }).expect(409)

    const detail = await api('get', route, cookie).expect(200)
    expect(detail.body.data.transactions).toHaveLength(1)
    expect(detail.body.data.transactions[0]).toMatchObject({
      status,
      failureReason: status === 'FAILED' ? 'Simulated payment decline' : null
    })
    const events = await api('get', `${route}/events`, cookie).expect(200)
    expect(events.body.data.map(event => event.newStatus)).toEqual(['CREATED', 'PROCESSING', status])
  }
)
