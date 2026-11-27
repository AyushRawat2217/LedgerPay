import { Plus } from 'lucide-react'
import { Filters } from '../components/common/Filters.jsx'
import { Button, Feedback, PageHeader, Pagination, RequestState, Status, Table } from '../components/common/ui.jsx'
import { PaymentLink } from '../components/payments/LedgerTables.jsx'
import { PaymentButtons, PaymentDialogs, usePaymentActions } from '../components/payments/PaymentDialogs.jsx'
import { useList } from '../hooks/useList.js'
import { formatDate, label, methods, money, paymentStatuses } from '../utils/format.js'

const filters = [{
  name: 'status',
  label: 'Status',
  options: [{ value: '', label: 'All statuses' }, ...paymentStatuses.map(value => ({ value, label: label(value) }))]
}]

const columns = [
  { title: 'Payment ID', render: item => <PaymentLink id={item.id} /> },
  { title: 'Customer', render: item => <span className="wrap-cell">{item.customerEmail}</span> },
  { title: 'Amount', render: item => <strong>{money(item.amountMinor)}</strong> },
  { title: 'Currency', render: item => item.currency },
  { title: 'Status', render: item => <Status value={item.status} /> },
  { title: 'Method', render: item => methods[item.paymentMethod] },
  { title: 'Created (UTC)', render: item => formatDate(item.createdAt) }
]

export default function Payments() {
  const list = useList('/payments')
  const actions = usePaymentActions(list.state.refresh)
  const paymentColumns = [...columns, {
    title: 'Actions',
    render: payment => <div className="row-actions"><PaymentButtons payment={payment} actions={actions} tone="ghost" /></div>
  }]

  return <>
    <PageHeader title="Payments" description="Create and manage simulated INR payments.">
      <Button onClick={() => actions.open('create')}><Plus size={18} /> New Payment</Button>
    </PageHeader>
    <Feedback message={actions.message} />
    <section className="panel">
      <Filters values={list.filters} onApply={list.setFilters} filters={filters} searchLabel="Payment ID or customer email" />
      <RequestState state={list.state}>{result => <>
        <Table columns={paymentColumns} rows={result.items} empty="No payments match this view" />
        <Pagination result={result} onPage={list.setPage} />
      </>}</RequestState>
    </section>
    <PaymentDialogs actions={actions} />
  </>
}
