const wholeNumber = new Intl.NumberFormat('en-IN')
const dateTime = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC'
})
const shortDate = new Intl.DateTimeFormat('en-IN', {
  month: 'short', day: 'numeric', timeZone: 'UTC'
})

export const paymentStatuses = ['CREATED', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'PARTIALLY_REFUNDED', 'REFUNDED']
export const methods = { CARD: 'Card', UPI: 'UPI', NET_BANKING: 'Net banking' }
const labels = {
  CREATED: 'Created',
  PROCESSING: 'Processing',
  SUCCEEDED: 'Succeeded',
  FAILED: 'Failed',
  PARTIALLY_REFUNDED: 'Partially refunded',
  REFUNDED: 'Refunded',
  PAYMENT_PROCESSING: 'Payment processing',
  REFUND: 'Refund',
  PROCESSING_STARTED: 'Processing started',
  PROCESSING_COMPLETED: 'Processing completed',
  REFUND_ISSUED: 'Refund issued'
}

export function label(value) {
  return labels[value] || value
}

export function money(minor) {
  const value = BigInt(minor)
  const magnitude = value < 0n ? -value : value
  return `${value < 0n ? '−' : ''}₹${wholeNumber.format(magnitude / 100n)}.${String(magnitude % 100n).padStart(2, '0')}`
}

export function amountMinor(value) {
  const trimmed = value.trim()
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error('Enter an INR amount with up to two decimal places.')
  }
  const [whole, decimal = ''] = trimmed.split('.')
  const minor = Number(whole) * 100 + Number(decimal.padEnd(2, '0'))
  if (minor < 1 || minor > 100_000_000) {
    throw new Error('Enter an amount between ₹0.01 and ₹10,00,000.00.')
  }
  return minor
}

export function amountInput(minor) {
  return `${Math.trunc(minor / 100)}.${String(minor % 100).padStart(2, '0')}`
}

export function shortId(id) {
  return id.slice(0, 8)
}

export function formatDate(value) {
  return dateTime.format(new Date(value))
}

export function formatShortDate(value) {
  return shortDate.format(new Date(value))
}
