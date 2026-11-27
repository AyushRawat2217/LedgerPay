import { pool } from '../config/db.js'
import { addDateFilters, merchantFilters, paginate } from './listQuery.js'

const refundColumns = `r.id, r.payment_id AS "paymentId", r.amount_minor AS "amountMinor", r.reason,
  r.status, r.created_at AS "createdAt"`
const listColumns = `${refundColumns}, p.currency, p.status AS "paymentStatus",
  p.amount_minor - p.refunded_amount_minor AS "remainingRefundableMinor"`
const tables = 'refunds r JOIN payments p ON p.id = r.payment_id'

export async function createRefund(client, paymentId, amountMinor, reason) {
  const { rows } = await client.query(`
    INSERT INTO refunds AS r (payment_id, amount_minor, reason) VALUES ($1, $2, $3)
    RETURNING ${refundColumns}
  `, [paymentId, amountMinor, reason])
  return rows[0]
}

export function listRefunds(userId, options, client = pool) {
  const filters = merchantFilters(userId)
  addDateFilters(filters, 'r.created_at', options)
  if (options.paymentId) filters.add(index => `r.payment_id = $${index}`, options.paymentId)
  if (options.search) {
    filters.add(index => `(strpos(r.id::text, lower($${index})) > 0
      OR strpos(r.payment_id::text, lower($${index})) > 0
      OR strpos(lower(r.reason), lower($${index})) > 0)`, options.search)
  }
  return paginate({ columns: listColumns, tables, filters, orderBy: '"createdAt"', options }, client)
}

export async function findRefund(userId, id) {
  const { rows } = await pool.query(`
    SELECT ${listColumns} FROM ${tables} WHERE p.user_id = $1 AND r.id = $2
  `, [userId, id])
  return rows[0]
}
