import { afterAll, beforeAll, expect, it } from 'vitest'
import request from 'supertest'
import { app } from '../../src/app.js'
import { assertDatabaseConfig } from '../../src/config/env.js'
import { pool } from '../../src/config/db.js'
import { migrate } from '../../database/migrate.js'

beforeAll(async () => {
  assertDatabaseConfig()
  await migrate()
})
afterAll(() => pool.end())

it('reports a live database and returns a request ID', async () => {
  const response = await request(app).get('/api/v1/health').expect(200)
  expect(response.body.data).toEqual({ status: 'ok', database: 'connected' })
  expect(response.headers['x-request-id']).toMatch(/^[a-f0-9-]{36}$/)
})

it('returns a consistent error for an unknown route', async () => {
  const response = await request(app).get('/api/v1/missing').expect(404)
  expect(response.body.error.code).toBe('NOT_FOUND')
})

it('can apply migrations repeatedly', async () => {
  await expect(migrate()).resolves.toEqual([])
})
