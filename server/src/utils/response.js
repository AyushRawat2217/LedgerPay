export function success(data, message) {
  return { success: true, data, message }
}

export function sendOperation(response, result) {
  if (result.replayed) response.set('Idempotency-Replayed', 'true')
  response.status(result.status).json(result.body)
}
