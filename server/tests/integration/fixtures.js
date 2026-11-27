import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { app } from '../../src/app.js'
import { withTransaction } from '../../src/config/db.js'

const prefix = `ledger-${randomUUID().slice(0, 12)}`

export function api(method, path, cookie, key) {
  const call = request(app)[method](`/api/v1${path}`).set('X-LedgerPay-Request', '1')
  if (cookie) call.set('Cookie', cookie)
  if (key) call.set('Idempotency-Key', key)
  return call
}

export async function merchant() {
  const values = {
    name: 'Test Merchant',
    businessName: 'Test Business',
    email: `${prefix}-${randomUUID().slice(0, 12)}@example.test`,
    password: 'good-password-123',
    confirmPassword: 'good-password-123'
  }
  const response = await api('post', '/auth/register').send(values).expect(201)
  return { id: response.body.data.id, cookie: response.headers['set-cookie'][0].split(';')[0] }
}

export const paymentInput = {
  amountMinor: 49_950,
  customerEmail: 'customer@example.test',
  paymentMethod: 'UPI'
}

export async function createPayment(cookie, values = {}) {
  const response = await api('post', '/payments', cookie).send({ ...paymentInput, ...values }).expect(201)
  return response.body.data
}

export async function cleanupMerchants() {
  await withTransaction(async client => {
    const { rows } = await client.query('SELECT id FROM users WHERE email LIKE $1', [`${prefix}-%`])
    const ids = rows.map(row => row.id)
    const merchantPayments = '(SELECT id FROM payments WHERE user_id = ANY($1::uuid[]))'
    await client.query(`DELETE FROM transactions WHERE payment_id IN ${merchantPayments}`, [ids])
    await client.query(`DELETE FROM refunds WHERE payment_id IN ${merchantPayments}`, [ids])
    await client.query(`DELETE FROM payment_events WHERE payment_id IN ${merchantPayments}`, [ids])
    await client.query('DELETE FROM payments WHERE user_id = ANY($1::uuid[])', [ids])
    await client.query('DELETE FROM idempotency_keys WHERE user_id = ANY($1::uuid[])', [ids])
    await client.query('DELETE FROM users WHERE id = ANY($1::uuid[])', [ids])
  })
}
