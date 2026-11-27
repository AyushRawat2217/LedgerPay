import { pool } from '../config/db.js'
import { addDateFilters, merchantFilters, paginate } from './listQuery.js'

const columns = `p.id, p.customer_email AS "customerEmail", p.amount_minor AS "amountMinor",
  p.currency, p.description, p.payment_method AS "paymentMethod", p.status,
  p.refunded_amount_minor AS "refundedAmountMinor",
  CASE WHEN p.status IN ('SUCCEEDED', 'PARTIALLY_REFUNDED')
    THEN p.amount_minor - p.refunded_amount_minor ELSE 0 END AS "remainingRefundableMinor",
  p.created_at AS "createdAt", p.updated_at AS "updatedAt"`

export async function createPayment(client, userId, { customerEmail, amountMinor, currency, description, paymentMethod }) {
  const { rows } = await client.query(`
    INSERT INTO payments AS p (user_id, customer_email, amount_minor, currency, description, payment_method)
    VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${columns}
  `, [userId, customerEmail, amountMinor, currency, description, paymentMethod])
  return rows[0]
}

export async function findPayment(userId, id, client = pool, lock = false) {
  const { rows } = await client.query(`
    SELECT ${columns} FROM payments p
    WHERE p.user_id = $1 AND p.id = $2 ${lock ? 'FOR UPDATE' : ''}
  `, [userId, id])
  return rows[0]
}

export function listPayments(userId, options) {
  const filters = merchantFilters(userId)
  addDateFilters(filters, 'p.created_at', options)
  if (options.status) filters.add(index => `p.status = $${index}`, options.status)
  if (options.search) {
    filters.add(index => `(strpos(p.id::text, lower($${index})) > 0
      OR strpos(p.customer_email, lower($${index})) > 0)`, options.search)
  }
  return paginate({ columns, tables: 'payments p', filters, orderBy: '"createdAt"', options })
}

export async function updatePayment(client, id, status, refundedAmountMinor = 0) {
  const { rows } = await client.query(`
    UPDATE payments AS p SET status = $2, refunded_amount_minor = $3, updated_at = clock_timestamp()
    WHERE p.id = $1 RETURNING ${columns}
  `, [id, status, refundedAmountMinor])
  return rows[0]
}

export async function addEvent(client, paymentId, previousStatus, newStatus, eventType) {
  await client.query(`
    INSERT INTO payment_events (payment_id, previous_status, new_status, event_type)
    VALUES ($1, $2, $3, $4)
  `, [paymentId, previousStatus, newStatus, eventType])
}

export async function listEvents(userId, paymentId) {
  const { rows } = await pool.query(`
    SELECT e.id, e.payment_id AS "paymentId", e.previous_status AS "previousStatus",
      e.new_status AS "newStatus", e.event_type AS "eventType", e.created_at AS "createdAt"
    FROM payment_events e JOIN payments p ON p.id = e.payment_id
    WHERE p.user_id = $1 AND e.payment_id = $2 ORDER BY e.event_order
  `, [userId, paymentId])
  return rows
}
