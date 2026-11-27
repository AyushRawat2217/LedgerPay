import { pool } from '../config/db.js'
import { addDateFilters, merchantFilters } from './listQuery.js'

export async function readSummary(userId, range) {
  const movementFilters = merchantFilters(userId)
  const paymentFilters = merchantFilters(userId)
  addDateFilters(movementFilters, 't.created_at', range)
  addDateFilters(paymentFilters, 'p.created_at', range)

  const { rows } = await pool.query(`
    WITH movements AS (
      SELECT t.created_at, t.amount_minor, t.transaction_type, t.status
      FROM transactions t JOIN payments p ON p.id = t.payment_id
      WHERE ${movementFilters.where}
    ), totals AS (
      SELECT
        count(*) FILTER (WHERE transaction_type = 'PAYMENT_PROCESSING' AND status = 'SUCCEEDED') AS succeeded,
        count(*) FILTER (WHERE transaction_type = 'PAYMENT_PROCESSING' AND status = 'FAILED') AS failed,
        count(*) FILTER (WHERE transaction_type = 'REFUND') AS refunds,
        COALESCE(sum(amount_minor) FILTER (WHERE transaction_type = 'PAYMENT_PROCESSING' AND status = 'SUCCEEDED'), 0) AS gross,
        COALESCE(sum(amount_minor) FILTER (WHERE transaction_type = 'REFUND'), 0) AS refunded
      FROM movements
    ), daily AS (
      SELECT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS date,
        COALESCE(sum(amount_minor) FILTER (WHERE transaction_type = 'PAYMENT_PROCESSING' AND status = 'SUCCEEDED'), 0)::text AS "volumeMinor"
      FROM movements GROUP BY 1
    ), status_counts AS (
      SELECT p.status, count(*) AS count FROM payments p
      WHERE ${paymentFilters.where}
      GROUP BY p.status
    )
    SELECT succeeded::text, failed::text, refunds::text, gross::text, refunded::text,
      (gross - refunded)::text AS net,
      COALESCE((SELECT json_agg(daily ORDER BY date) FROM daily), '[]') AS timeline,
      COALESCE((SELECT json_agg(status_counts ORDER BY status) FROM status_counts), '[]') AS distribution
    FROM totals
  `, movementFilters.values)
  return rows[0]
}
