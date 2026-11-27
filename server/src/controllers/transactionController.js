import { getTransaction, listTransactions, transactionCsv } from '../services/transactionService.js'
import { success } from '../utils/response.js'

export async function list(request, response) {
  response.json(success(await listTransactions(request.user.id, request.input), 'Transactions retrieved.'))
}

export async function detail(request, response) {
  response.json(success(await getTransaction(request.user.id, request.input.id), 'Transaction retrieved.'))
}

export async function exportCsv(request, response) {
  const csv = await transactionCsv(request.user.id, request.input)
  response.attachment('ledgerpay-transactions.csv').type('text/csv').send(csv)
}
