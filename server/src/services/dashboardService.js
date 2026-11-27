import { readSummary } from '../repositories/dashboardRepository.js'
import { listTransactions } from '../repositories/transactionRepository.js'

export async function getSummary(userId, range) {
  const totals = await readSummary(userId, range)
  const successfulPayments = Number(totals.succeeded)
  const failedPayments = Number(totals.failed)
  const completed = successfulPayments + failedPayments
  return {
    totalVolumeMinor: totals.gross,
    netVolumeMinor: totals.net,
    refundedVolumeMinor: totals.refunded,
    successfulPayments,
    failedPayments,
    totalRefunds: Number(totals.refunds),
    successRate: completed === 0 ? 0 : Math.round(successfulPayments * 10000 / completed) / 100,
    timeline: totals.timeline,
    distribution: totals.distribution
  }
}

export async function getActivity(userId, range) {
  const { items } = await listTransactions(userId, { ...range, limit: 8 })
  return items
}
