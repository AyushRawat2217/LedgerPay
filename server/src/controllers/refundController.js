import * as refunds from '../services/refundService.js'
import { sendOperation, success } from '../utils/response.js'

export async function create(request, response) {
  const { id, 'idempotency-key': key, ...input } = request.input
  sendOperation(response, await refunds.issueRefund(request.user.id, key, id, input))
}

export async function list(request, response) {
  response.json(success(await refunds.listRefunds(request.user.id, request.input), 'Refunds retrieved.'))
}

export async function detail(request, response) {
  response.json(success(await refunds.getRefund(request.user.id, request.input.id), 'Refund retrieved.'))
}
