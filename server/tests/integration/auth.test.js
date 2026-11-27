import { randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { env } from '../../src/config/env.js'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { migrate } from '../../database/migrate.js'
import { app } from '../../src/app.js'
import { pool, withTransaction } from '../../src/config/db.js'

const api = '/api/v1/auth'
const prefix = `auth-${randomUUID().slice(0, 12)}`
const form = {
  name: 'Ada Merchant',
  businessName: 'Test Store',
  email: '',
  password: 'good-password-123',
  confirmPassword: 'good-password-123'
}
const csrf = 'X-LedgerPay-Request'
async function register() {
  const response = await request(app).post(`${api}/register`).set(csrf, '1').send(form).expect(201)
  return { response, cookie: response.headers['set-cookie'][0].split(';')[0] }
}

beforeAll(migrate)
beforeEach(() => {
  form.email = `${prefix}-${randomUUID()}@example.test`
})
afterAll(async () => {
  try {
    await withTransaction(client => client.query('DELETE FROM users WHERE email LIKE $1', [`${prefix}-%`]))
  } finally {
    await pool.end()
  }
})

describe('merchant authentication', () => {
  it('rejects unauthenticated requests and cross-origin mutations', async () => {
    await request(app).get(`${api}/me`).expect(401)
    await request(app).post(`${api}/register`).send(form).expect(403)
    await request(app).post(`${api}/register`).set(csrf, '1')
      .set('Origin', 'https://outside.example').send(form).expect(403)
  })

  it('rejects expired session tokens', async () => {
    const { response } = await register()
    const user = response.body.data
    const token = jwt.sign({ version: 0 }, env.jwtSecret, {
      issuer: 'ledgerpay', subject: user.id, expiresIn: -1
    })
    const expired = await request(app).get(`${api}/me`)
      .set('Cookie', `ledgerpay_session=${token}`).expect(401)
    expect(expired.body.error.code).toBe('AUTH_REQUIRED')
  })

  it('validates email, passwords and matching confirmation', async () => {
    const response = await request(app).post(`${api}/register`).set(csrf, '1')
      .send({ ...form, email: 'invalid', password: 'é'.repeat(40) }).expect(400)
    expect(response.body.error.details.map(error => error.field))
      .toEqual(expect.arrayContaining(['email', 'password', 'confirmPassword']))
  })

  it('registers a merchant using an HttpOnly session and hashes the password', async () => {
    const { response } = await register()
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly')
    expect(response.body.data).toMatchObject({ email: form.email, businessName: form.businessName })
    expect(response.body.data).not.toHaveProperty('passwordHash')

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email = $1', [form.email])
    expect(await bcrypt.compare(form.password, rows[0].password_hash)).toBe(true)

    await request(app).post(`${api}/register`).set(csrf, '1')
      .send({ ...form, email: form.email.toUpperCase() }).expect(409)
  })

  it('allows login and rejects incorrect credentials', async () => {
    await register()
    await request(app).post(`${api}/login`).set(csrf, '1')
      .send({ email: form.email, password: 'wrong-password' }).expect(401)
    await request(app).post(`${api}/login`).set(csrf, '1')
      .send({ email: form.email.toUpperCase(), password: form.password }).expect(200)
  })

  it('updates the merchant profile and changes the password', async () => {
    const { cookie } = await register()
    const profile = await request(app).patch(`${api}/profile`).set(csrf, '1').set('Cookie', cookie)
      .send({ name: 'Ada Merchant', businessName: 'Updated Store' }).expect(200)
    expect(profile.body.data.businessName).toBe('Updated Store')

    const values = { password: 'updated-password', confirmPassword: 'updated-password' }
    await request(app).patch(`${api}/password`).set(csrf, '1').set('Cookie', cookie)
      .send({ ...values, currentPassword: 'wrong-old-password' }).expect(400)
    const updated = await request(app).patch(`${api}/password`).set(csrf, '1').set('Cookie', cookie)
      .send({ ...values, currentPassword: form.password }).expect(200)
    await request(app).get(`${api}/me`).set('Cookie', cookie).expect(401)
    const newCookie = updated.headers['set-cookie'][0].split(';')[0]
    await request(app).get(`${api}/me`).set('Cookie', newCookie).expect(200)
  })

  it('invalidates the session when the merchant signs out', async () => {
    const { cookie } = await register()
    await request(app).post(`${api}/logout`).set(csrf, '1').set('Cookie', cookie).expect(200)
    await request(app).get(`${api}/me`).set('Cookie', cookie).expect(401)
  })
})
