import pg from 'pg'
import { assertDatabaseConfig, env } from './env.js'

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  connectionTimeoutMillis: 3000,
  options: '-c timezone=UTC'
})

pool.on('error', error => console.error('Idle PostgreSQL connection failed', error.code))

export async function checkDatabase() {
  assertDatabaseConfig()
  await pool.query('SELECT 1')
}

export async function withTransaction(work) {
  assertDatabaseConfig()
  const client = await pool.connect()
  let releaseError

  try {
    await client.query('BEGIN')
    const result = await work(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    try {
      await client.query('ROLLBACK')
    } catch (rollbackError) {
      releaseError = rollbackError
    }
    throw error
  } finally {
    client.release(releaseError)
  }
}
