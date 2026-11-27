import { describe, expect, it } from 'vitest'
import { canTransition, remainingRefundable, validAmountMinor } from '../../src/services/paymentRules.js'
import { refundStatus } from '../../src/services/refundService.js'
import { requestHash } from '../../src/services/idempotencyService.js'

describe('payment business rules', () => {
  it.each([0, -1, 3.4, NaN, Infinity, '100', 100_000_001, [], null])('rejects amount %s', value => {
    expect(validAmountMinor(value)).toBe(false)
  })

  it('accepts whole paise within the supported range', () => {
    expect([1, 49_950, 100_000_000].every(validAmountMinor)).toBe(true)
  })

  it('allows only the specified lifecycle transitions', () => {
    expect(canTransition('CREATED', 'PROCESSING')).toBe(true)
    expect(canTransition('PROCESSING', 'FAILED')).toBe(true)
    expect(canTransition('PROCESSING', 'SUCCEEDED')).toBe(true)
    expect(canTransition('SUCCEEDED', 'REFUNDED')).toBe(true)
    expect(canTransition('PARTIALLY_REFUNDED', 'PARTIALLY_REFUNDED')).toBe(true)
    expect(canTransition('CREATED', 'REFUNDED')).toBe(false)
    expect(canTransition('FAILED', 'PROCESSING')).toBe(false)
    expect(canTransition('REFUNDED', 'REFUNDED')).toBe(false)
  })

  it('calculates and validates refundable balances', () => {
    const payment = { status: 'PARTIALLY_REFUNDED', amountMinor: 600, refundedAmountMinor: 100 }
    expect(remainingRefundable(payment)).toBe(500)
    expect(remainingRefundable({ ...payment, status: 'FAILED' })).toBe(0)
    expect(refundStatus(payment, 200)).toBe('PARTIALLY_REFUNDED')
    expect(refundStatus(payment, 500)).toBe('REFUNDED')
    expect(() => refundStatus(payment, 501)).toThrow('exceeds')
    expect(() => refundStatus(payment, 0)).toThrow('whole paise')
    expect(() => refundStatus({ ...payment, status: 'CREATED' }, 1)).toThrow('Only successful')
  })

  it('hashes the normalized request independently of field ordering', () => {
    const input = { amountMinor: 2500, reason: 'Test' }
    const hash = requestHash('REFUND_CREATE', 'target', input)
    expect(requestHash('REFUND_CREATE', 'target', { reason: 'Test', amountMinor: 2500 })).toBe(hash)
    expect(requestHash('REFUND_CREATE', 'other', input)).not.toBe(hash)
    expect(requestHash('PAYMENT_PROCESS', 'target', input)).not.toBe(hash)
    expect(requestHash('REFUND_CREATE', 'target', { ...input, amountMinor: 100 })).not.toBe(hash)
  })
})
