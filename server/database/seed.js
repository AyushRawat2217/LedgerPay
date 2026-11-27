import { readFile } from 'node:fs/promises'
import { migrate } from './migrate.js'
import { pool } from '../src/config/db.js'
import { env } from '../src/config/env.js'
import { login, register } from '../src/services/authService.js'
import { createPayment, processPayment } from '../src/services/paymentService.js'
import { issueRefund } from '../src/services/refundService.js'

async function seed() {
  if (env.mode !== 'development') throw new Error('The demo seed requires NODE_ENV=development.')
  const password = process.env.DEMO_PASSWORD
  if (!password || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Set DEMO_PASSWORD to at least 8 characters and at most 72 UTF-8 bytes.')
  }

  await migrate()
  const email = 'demo@ledgerpay.example'
  let merchant
  try {
    merchant = await register({ email, password, name: 'Demo Merchant', businessName: 'LedgerPay Demo Store' })
  } catch (error) {
    if (error.code !== 'EMAIL_IN_USE') throw error
    merchant = await login({ email, password })
  }

  const sql = await readFile(new URL('./seed.sql', import.meta.url), 'utf8')
  const { rows } = await pool.query(sql)
  for (const { key, outcome, refundMinor, refundReason, ...payment } of rows) {
    const created = await createPayment(merchant.id, key, payment)
    if (!created.body.success) throw new Error(created.body.error.message)
    const id = created.body.data.id
    if (outcome) {
      const processed = await processPayment(merchant.id, key, id, { outcome })
      if (!processed.body.success) throw new Error(processed.body.error.message)
    }
    if (refundMinor) {
      const refunded = await issueRefund(merchant.id, key, id, { amountMinor: refundMinor, reason: refundReason })
      if (!refunded.body.success) throw new Error(refunded.body.error.message)
    }
  }
  console.log(`Demo ledger is ready for ${email}.`)
}

try {
  await seed()
} catch (error) {
  console.error('Seeding failed.', error.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
