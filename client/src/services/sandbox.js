const example = {
  amountMinor: 49950,
  customerEmail: 'sandbox-customer@example.test',
  paymentMethod: 'UPI',
  description: 'Sandbox order'
}

export const operations = {
  create: { method: 'POST', path: '/payments', example },
  process: { method: 'POST', path: '/payments/:id/process', example: { outcome: 'SUCCESS' } },
  refund: { method: 'POST', path: '/payments/:id/refunds', example: { amountMinor: 49950, reason: 'Sandbox refund' } },
  payments: { method: 'GET', path: '/payments' },
  payment: { method: 'GET', path: '/payments/:id' },
  events: { method: 'GET', path: '/payments/:id/events' },
  refunds: { method: 'GET', path: '/refunds' },
  transactions: { method: 'GET', path: '/transactions' },
  summary: { method: 'GET', path: '/dashboard/summary' }
}

export const scenarios = {
  success: 'Successful payment',
  decline: 'Failed payment',
  replay: 'Duplicate request with the same key',
  conflict: 'Same key with different data',
  invalid: 'Invalid amount',
  full: 'Full refund',
  partial: 'Partial refund',
  excessive: 'Refund above remaining balance'
}

export function endpoint(operation, id) {
  const selection = operations[operation]
  if (!selection) throw new Error('Choose a supported endpoint.')
  if (!selection.path.includes(':id')) return selection.path
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error('Enter a valid payment ID.')
  }
  return selection.path.replace(':id', id)
}

export async function runScenario(name, execute) {
  const key = crypto.randomUUID()
  const input = { ...example, description: `Scenario: ${scenarios[name]}` }

  if (name === 'invalid') {
    const response = await execute('create', '', { ...input, amountMinor: 0 }, key)
    return response.status === 400 ? 'The API rejected a zero amount.' : 'The API returned an unexpected status.'
  }

  const created = await execute('create', '', input, key)
  if (created.status !== 201) return 'The scenario stopped because the payment could not be created.'
  const paymentId = created.result.data.id

  if (name === 'replay' || name === 'conflict') {
    const body = name === 'conflict' ? { ...input, amountMinor: input.amountMinor + 1 } : input
    const repeat = await execute('create', '', body, key)
    if (name === 'conflict' && repeat.result?.error?.code === 'IDEMPOTENCY_CONFLICT') {
      return 'The API rejected the changed request with HTTP 409.'
    }
    if (repeat.replayed && repeat.result?.data?.id === paymentId) {
      return `Both requests returned payment ${paymentId}. The later response was replayed.`
    }
    return 'The API returned an unexpected idempotency result.'
  }

  const outcome = name === 'decline' ? 'FAILURE' : 'SUCCESS'
  const processed = await execute('process', paymentId, { outcome }, crypto.randomUUID())
  if (processed.status !== 200) return 'The scenario stopped because the payment could not be processed.'
  if (name === 'success' || name === 'decline') {
    return `Payment ${paymentId} reached ${processed.result.data.status}.`
  }

  const amountMinor = { full: input.amountMinor, partial: 10000, excessive: input.amountMinor + 1 }[name]
  const refund = await execute('refund', paymentId, { amountMinor, reason: 'Sandbox refund' }, crypto.randomUUID())
  if (name === 'excessive' && refund.result?.error?.code === 'REFUND_EXCEEDS_REMAINING') {
    return 'The API rejected a refund above the remaining balance.'
  }
  return refund.status === 201
    ? `Refund ${refund.result.data.id} recorded. Payment status is ${refund.result.data.paymentStatus}.`
    : 'The API returned an unexpected refund result.'
}
