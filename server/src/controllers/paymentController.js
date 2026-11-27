import * as payments from '../services/paymentService.js'
import { sendOperation, success } from '../utils/response.js'

export async function create(request, response) {
  const { 'idempotency-key': key, ...input } = request.input
  sendOperation(response, await payments.createPayment(request.user.id, key, input))
}

export async function process(request, response) {
  const { id, 'idempotency-key': key, outcome } = request.input
  sendOperation(response, await payments.processPayment(request.user.id, key, id, { outcome }))
}

export async function list(request, response) {
  response.json(success(await payments.listPayments(request.user.id, request.input), 'Payments retrieved.'))
}

export async function detail(request, response) {
  response.json(success(await payments.getPayment(request.user.id, request.input.id), 'Payment retrieved.'))
}

export async function events(request, response) {
  response.json(success(await payments.getEvents(request.user.id, request.input.id), 'Payment events retrieved.'))
}
