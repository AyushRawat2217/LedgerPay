import { afterAll, beforeAll, expect, it } from 'vitest'
import { migrate } from '../../database/migrate.js'
import { pool } from '../../src/config/db.js'
import { endpoint, operations, runScenario, scenarios } from '../../../client/src/services/sandbox.js'
import { api, cleanupMerchants, merchant } from './fixtures.js'

beforeAll(migrate)
afterAll(async () => {
  await cleanupMerchants()
  await pool.end()
})

const expectedStatuses = {
  success: 200, decline: 200, replay: 201, conflict: 409,
  invalid: 400, full: 201, partial: 201, excessive: 409
}

it.each(Object.keys(scenarios))('runs the %s sandbox scenario against PostgreSQL-backed HTTP routes', async scenario => {
  const { cookie } = await merchant()
  const responses = []

  const message = await runScenario(scenario, async (operation, id, body, key) => {
    const method = operations[operation].method.toLowerCase()
    const response = await api(method, endpoint(operation, id), cookie, key).send(body)
    const result = { status: response.status, result: response.body, replayed: response.headers['idempotency-replayed'] === 'true' }
    responses.push(result)
    return result
  })
  expect(responses.at(-1).status).toBe(expectedStatuses[scenario])
  expect(message).not.toMatch(/unexpected|stopped/)
  if (scenario === 'replay') {
    expect(responses.at(-1).replayed).toBe(true)
    const payments = await api('get', '/payments', cookie).expect(200)
    expect(payments.body.data.total).toBe(1)
  }
  if (scenario === 'full' || scenario === 'partial') {
    expect(responses.at(-1).result.data.paymentStatus).toBe(scenario === 'full' ? 'REFUNDED' : 'PARTIALLY_REFUNDED')
  }
})

it('exports filtered transactions only for the authenticated merchant', async () => {
  const { cookie } = await merchant()
  const other = await merchant()
  const create = (operation, id, body, key) => api('post', endpoint(operation, id), cookie, key).send(body)
    .then(response => ({ status: response.status, result: response.body }))

  await runScenario('partial', create)
  const csv = await api('get', '/transactions/export?type=REFUND', cookie).expect(200)
  expect(csv.headers['content-type']).toContain('text/csv')
  expect(csv.headers['content-disposition']).toContain('ledgerpay-transactions.csv')
  expect(csv.text).toContain('"REFUND",10000,"INR","SUCCEEDED"')
  expect(csv.text).not.toContain('PAYMENT_PROCESSING')
  await api('get', '/transactions/export').expect(401)
  const empty = await api('get', '/transactions/export', other.cookie).expect(200)
  expect(empty.text.trimEnd().split('\r\n')).toHaveLength(1)
})
