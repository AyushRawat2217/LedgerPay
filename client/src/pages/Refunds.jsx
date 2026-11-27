import { Filters } from '../components/common/Filters.jsx'
import { Button, ButtonLink, Feedback, PageHeader, Pagination, RequestState } from '../components/common/ui.jsx'
import { RefundTable } from '../components/payments/LedgerTables.jsx'
import { PaymentButtons, PaymentDialogs, usePaymentActions } from '../components/payments/PaymentDialogs.jsx'
import { useList } from '../hooks/useList.js'

export default function Refunds() {
  const list = useList('/refunds')
  const actions = usePaymentActions(list.state.refresh)

  return <>
    <PageHeader title="Refunds" description="Track refunded amounts and the balance still eligible for refund.">
      <ButtonLink to="/payments" tone="secondary">Find a payment</ButtonLink>
    </PageHeader>
    <Feedback message={actions.message} />
    <section className="panel">
      {list.paymentId && <div className="filter-chip">Payment {list.paymentId} <Button tone="ghost" onClick={list.clearPayment}>Clear payment filter</Button></div>}
      <Filters values={list.filters} onApply={list.setFilters} searchLabel="Refund ID, payment ID or reason" />
      <RequestState state={list.state}>{result => <>
        <RefundTable rows={result.items} action={refund => <PaymentButtons actions={actions} tone="ghost"
          payment={{ ...refund, id: refund.paymentId, status: refund.paymentStatus }} />} />
        <Pagination result={result} onPage={list.setPage} />
      </>}</RequestState>
    </section>
    <PaymentDialogs actions={actions} />
  </>
}
