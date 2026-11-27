import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true })

const mode = process.env.NODE_ENV || 'development'
const testing = mode === 'test'

export const env = {
  mode,
  testing,
  production: mode === 'production',
  host: process.env.HOST || '127.0.0.1',
  port: Number(process.env.PORT || 3000),
  appOrigin: new URL(process.env.APP_ORIGIN || 'http://127.0.0.1:5173').origin,
  databaseUrl: testing ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL,
  jwtSecret: testing
    ? process.env.TEST_JWT_SECRET || 'ledgerpay-test-only-secret-never-used-in-production'
    : process.env.JWT_SECRET,
  trustProxyHops: Number(process.env.TRUST_PROXY_HOPS || 0)
}

export function assertDatabaseConfig() {
  if (!env.databaseUrl) {
    throw new Error(`Set ${testing ? 'TEST_DATABASE_URL' : 'DATABASE_URL'} in server/.env.`)
  }

  if (testing) {
    const testDatabase = decodeURIComponent(new URL(env.databaseUrl).pathname)
    const developmentDatabase = process.env.DATABASE_URL
      ? decodeURIComponent(new URL(process.env.DATABASE_URL).pathname)
      : null
    if (!testDatabase.endsWith('_test') || testDatabase === developmentDatabase) {
      throw new Error('TEST_DATABASE_URL must point to a separate database with a name ending in _test.')
    }
  }
}

export function assertServerConfig() {
  assertDatabaseConfig()
  if (!env.jwtSecret || env.jwtSecret.length < 32 || env.jwtSecret.startsWith('replace-with-')) {
    throw new Error('Set JWT_SECRET to a unique random secret of at least 32 characters.')
  }
  if (env.production && !env.appOrigin.startsWith('https://')) {
    throw new Error('APP_ORIGIN must use HTTPS in production.')
  }
  if (!Number.isInteger(env.trustProxyHops) || env.trustProxyHops < 0) {
    throw new Error('TRUST_PROXY_HOPS must be a nonnegative integer.')
  }
}
