import { exportTransactions, findTransaction, listTransactions } from '../repositories/transactionRepository.js'
import { csvRow } from '../utils/csv.js'
import { ApiError } from '../utils/ApiError.js'

export { listTransactions }

export async function getTransaction(userId, id) {
  const transaction = await findTransaction(userId, id)
  if (!transaction) throw new ApiError(404, 'TRANSACTION_NOT_FOUND', 'Transaction not found.')
  return transaction
}

export async function transactionCsv(userId, filters) {
  const maximumRows = 10000
  const rows = await exportTransactions(userId, filters, maximumRows)
  if (rows.length > maximumRows) {
    throw new ApiError(400, 'EXPORT_TOO_LARGE', 'Narrow the filters to export up to 10,000 transactions.')
  }
  const header = ['transaction_id', 'payment_id', 'refund_id', 'operation', 'amount_minor', 'currency', 'result', 'failure_reason', 'created_at_utc']
  const records = rows.map(row => csvRow([
    row.id, row.paymentId, row.refundId, row.type, row.amountMinor, row.currency, row.status,
    row.failureReason, row.createdAt.toISOString()
  ]))
  return [csvRow(header), ...records].join('\r\n') + '\r\n'
}
