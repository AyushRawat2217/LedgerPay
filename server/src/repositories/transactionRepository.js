import { pool } from '../config/db.js'
import { addDateFilters, merchantFilters, paginate } from './listQuery.js'

const tables = 'transactions t JOIN payments p ON p.id = t.payment_id'
const columns = `t.id, t.payment_id AS "paymentId", t.refund_id AS "refundId",
  t.transaction_type AS type, t.amount_minor AS "amountMinor", p.currency, t.status,
  t.failure_reason AS "failureReason", t.created_at AS "createdAt"`

export async function addTransaction(client, { paymentId, refundId = null, type, amountMinor, status, failureReason = null }) {
  await client.query(`
    INSERT INTO transactions (payment_id, refund_id, transaction_type, amount_minor, status, failure_reason)
    VALUES ($1, $2, $3, $4, $5, $6)
  `, [paymentId, refundId, type, amountMinor, status, failureReason])
}

function transactionFilters(userId, options) {
  const filters = merchantFilters(userId)
  addDateFilters(filters, 't.created_at', options)
  if (options.status) filters.add(index => `t.status = $${index}`, options.status)
  if (options.type) filters.add(index => `t.transaction_type = $${index}`, options.type)
  if (options.paymentId) filters.add(index => `t.payment_id = $${index}`, options.paymentId)
  if (options.search) {
    filters.add(index => `(strpos(t.id::text, lower($${index})) > 0
      OR strpos(t.payment_id::text, lower($${index})) > 0
      OR strpos(p.customer_email, lower($${index})) > 0)`, options.search)
  }
  return filters
}

export function listTransactions(userId, options, client = pool) {
  return paginate({ columns, tables, filters: transactionFilters(userId, options), orderBy: '"createdAt"', options }, client)
}

export async function exportTransactions(userId, options, maximumRows) {
  const filters = transactionFilters(userId, options)
  const direction = options.sort === 'asc' ? 'ASC' : 'DESC'
  const params = [...filters.values, maximumRows + 1]
  const { rows } = await pool.query(`
    SELECT ${columns} FROM ${tables} WHERE ${filters.where}
    ORDER BY t.created_at ${direction}, t.id ${direction} LIMIT $${params.length}
  `, params)
  return rows
}

export async function findTransaction(userId, id) {
  const { rows } = await pool.query(`
    SELECT ${columns} FROM transactions t JOIN payments p ON p.id = t.payment_id
    WHERE p.user_id = $1 AND t.id = $2
  `, [userId, id])
  return rows[0]
}
