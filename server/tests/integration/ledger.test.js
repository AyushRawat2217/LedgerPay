import { afterAll, beforeAll, expect, it } from 'vitest'
import { migrate } from '../../database/migrate.js'
import { pool } from '../../src/config/db.js'
import { api, cleanupMerchants, createPayment, merchant } from './fixtures.js'

beforeAll(migrate)
afterAll(async () => {
  await cleanupMerchants()
  await pool.end()
})

it('counts only completed attempts and reconciles successful operations in the selected UTC date range', async () => {
  const { cookie } = await merchant()
  const succeeded = await createPayment(cookie, { amountMinor: 5000 })
  const failed = await createPayment(cookie, { amountMinor: 2000 })
  await createPayment(cookie, { amountMinor: 3000 })
  await api('post', `/payments/${succeeded.id}/process`, cookie).send({ outcome: 'SUCCESS' }).expect(200)
  await api('post', `/payments/${failed.id}/process`, cookie).send({ outcome: 'FAILURE' }).expect(200)
  await api('post', `/payments/${succeeded.id}/refunds`, cookie).send({ amountMinor: 500, reason: 'Partial return' }).expect(201)

  const today = new Date().toISOString().slice(0, 10)
  const summary = await api('get', `/dashboard/summary?from=${today}&to=${today}`, cookie).expect(200)
  expect(summary.body.data).toEqual({
    totalVolumeMinor: '5000',
    netVolumeMinor: '4500',
    refundedVolumeMinor: '500',
    successfulPayments: 1,
    failedPayments: 1,
    totalRefunds: 1,
    successRate: 50,
    timeline: [{ date: today, volumeMinor: '5000' }],
    distribution: [{ status: 'CREATED', count: 1 }, { status: 'FAILED', count: 1 }, { status: 'PARTIALLY_REFUNDED', count: 1 }]
  })
  const old = await api('get', '/dashboard/summary?to=2000-01-01', cookie).expect(200)
  expect(old.body.data).toMatchObject({ successRate: 0, netVolumeMinor: '0', distribution: [] })

  const activity = await api('get', '/dashboard/activity', cookie).expect(200)
  expect(activity.body.data).toHaveLength(3)
  const list = await api('get', '/transactions?type=PAYMENT_PROCESSING&status=FAILED', cookie).expect(200)
  const { id } = list.body.data.items[0]
  await api('get', `/transactions/${id}`, cookie).expect(200)
  const other = await merchant()
  await api('get', `/transactions/${id}`, other.cookie).expect(404)
  const otherSummary = await api('get', '/dashboard/summary', other.cookie).expect(200)
  expect(otherSummary.body.data.totalVolumeMinor).toBe('0')
})

it('rolls back payment changes, events and the key claim after an unexpected ledger write failure', async () => {
  const { id, cookie } = await merchant()
  const payment = await createPayment(cookie, { description: 'integration test: rollback only' })
  await pool.query(`
    CREATE OR REPLACE FUNCTION fail_test_transaction() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF EXISTS (SELECT 1 FROM payments WHERE id = NEW.payment_id AND description = 'integration test: rollback only') THEN
        RAISE EXCEPTION 'Synthetic ledger write failure';
      END IF;
      RETURN NEW;
    END
    $$;
    CREATE TRIGGER fail_test_transaction BEFORE INSERT ON transactions
    FOR EACH ROW EXECUTE FUNCTION fail_test_transaction();
  `)

  const process = () => api('post', `/payments/${payment.id}/process`, cookie, 'rollback-key').send({ outcome: 'SUCCESS' })
  try {
    const failure = await process().expect(500)
    expect(failure.body.error.code).toBe('INTERNAL_ERROR')
    const detail = await api('get', `/payments/${payment.id}`, cookie).expect(200)
    expect(detail.body.data).toMatchObject({ status: 'CREATED', transactions: [] })
    const events = await api('get', `/payments/${payment.id}/events`, cookie).expect(200)
    expect(events.body.data.map(event => event.newStatus)).toEqual(['CREATED'])
    const keys = await pool.query('SELECT id FROM idempotency_keys WHERE user_id = $1', [id])
    expect(keys.rowCount).toBe(0)
  } finally {
    await pool.query('DROP TRIGGER fail_test_transaction ON transactions; DROP FUNCTION fail_test_transaction();')
  }

  const retry = await process().expect(200)
  expect(retry.body.data.status).toBe('SUCCEEDED')
  expect(retry.headers['idempotency-replayed']).toBeUndefined()
})
