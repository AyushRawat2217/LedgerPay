import { Download } from 'lucide-react'
import { useState } from 'react'
import { apiPath, requestRaw } from '../services/api.js'
import { Filters } from '../components/common/Filters.jsx'
import { Button, Feedback, PageHeader, Pagination, RequestState } from '../components/common/ui.jsx'
import { TransactionTable } from '../components/payments/LedgerTables.jsx'
import { useList } from '../hooks/useList.js'

const filters = [
  { name: 'type', label: 'Operation', options: [
    { value: '', label: 'All operations' },
    { value: 'PAYMENT_PROCESSING', label: 'Payment processing' },
    { value: 'REFUND', label: 'Refund' }
  ] },
  { name: 'status', label: 'Result', options: [
    { value: '', label: 'All results' }, { value: 'SUCCEEDED', label: 'Succeeded' }, { value: 'FAILED', label: 'Failed' }
  ] }
]

export default function Transactions() {
  const list = useList('/transactions')
  const [exporting, setExporting] = useState(false)
  const [feedback, setFeedback] = useState({})

  async function exportCsv() {
    if (exporting) return
    setExporting(true)
    setFeedback({})
    try {
      const { page: _page, limit: _limit, ...filters } = list.query
      const { status, result } = await requestRaw(apiPath('/transactions/export', filters))
      if (status !== 200 || typeof result !== 'string') {
        throw new Error(result?.error?.message || 'The CSV export failed.')
      }
      const url = URL.createObjectURL(new Blob([result], { type: 'text/csv; charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'ledgerpay-transactions.csv'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setFeedback({ message: 'CSV downloaded.' })
    } catch (error) {
      setFeedback({ error: error.message })
    } finally {
      setExporting(false)
    }
  }

  return <>
    <PageHeader title="Transactions" description="Review successful movements and failed payment attempts.">
      <Button tone="secondary" onClick={exportCsv} disabled={exporting}><Download size={17} />{exporting ? 'Exporting…' : 'Export CSV'}</Button>
    </PageHeader>
    <Feedback {...feedback} />
    <section className="panel">
      {list.paymentId && <div className="filter-chip">Payment {list.paymentId} <Button tone="ghost" onClick={list.clearPayment}>Clear payment filter</Button></div>}
      <Filters values={list.filters} onApply={list.setFilters} filters={filters} searchLabel="Transaction ID, payment ID or email" />
      <RequestState state={list.state}>{result => <>
        <TransactionTable rows={result.items} />
        <Pagination result={result} onPage={list.setPage} />
      </>}</RequestState>
    </section>
  </>
}
