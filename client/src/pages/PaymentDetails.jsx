import { ArrowLeft, CircleDot } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Empty, Feedback, PageHeader, RequestState, Section, Status, TextLink } from '../components/common/ui.jsx'
import { RefundTable, TransactionTable } from '../components/payments/LedgerTables.jsx'
import { PaymentButtons, PaymentDialogs, usePaymentActions } from '../components/payments/PaymentDialogs.jsx'
import { useRequest } from '../hooks/useRequest.js'
import { formatDate, label, methods, money } from '../utils/format.js'

function Timeline({ state }) {
  return <Section title="Payment lifecycle">
    <RequestState state={state}>{events => events.length ? <ol className="timeline">
      {events.map(event => <li key={event.id}>
        <CircleDot size={17} aria-hidden="true" />
        <div><strong>{label(event.eventType)}</strong><small>{formatDate(event.createdAt)} UTC</small></div>
        <Status value={event.newStatus} />
      </li>)}
    </ol> : <Empty title="No lifecycle events" />}</RequestState>
  </Section>
}

function PaymentFacts({ payment }) {
  const facts = [
    ['Payment ID', payment.id],
    ['Customer email', payment.customerEmail],
    ['Description', payment.description || '—'],
    ['Payment method', methods[payment.paymentMethod]],
    ['Currency', payment.currency],
    ['Refunded', money(payment.refundedAmountMinor)],
    ['Remaining refundable', money(payment.remainingRefundableMinor)],
    ['Created (UTC)', formatDate(payment.createdAt)],
    ['Updated (UTC)', formatDate(payment.updatedAt)]
  ]
  return <dl className="facts">{facts.map(([title, value]) => (
    <div key={title}><dt>{title}</dt><dd>{value}</dd></div>
  ))}</dl>
}

export default function PaymentDetails() {
  const { id } = useParams()
  const encodedId = encodeURIComponent(id)
  const path = `/payments/${encodedId}`
  const paymentState = useRequest(path)
  const events = useRequest(`${path}/events`)
  const actions = usePaymentActions(() => {
    paymentState.refresh()
    events.refresh()
  })

  return <>
    <Link to="/payments" className="back-link"><ArrowLeft size={17} /> All payments</Link>
    <Feedback message={actions.message} />
    <RequestState state={paymentState}>{payment => <>
      <PageHeader title={money(payment.amountMinor)} description="Payment details">
        <Status value={payment.status} /><PaymentButtons actions={actions} payment={payment} />
      </PageHeader>
      <div className="details-grid">
        <Section title="Payment information"><PaymentFacts payment={payment} /></Section>
        <Timeline state={events} />
      </div>
      <Section title="Transactions" action={payment.transactionCount > 0 && <TextLink to={`/transactions?paymentId=${encodedId}`}>View all</TextLink>}>
        <TransactionTable rows={payment.transactions} />
      </Section>
      <Section title="Refund history" action={payment.refundCount > 0 && <TextLink to={`/refunds?paymentId=${encodedId}`}>View all</TextLink>}>
        <RefundTable rows={payment.refunds} />
      </Section>
    </>}</RequestState>
    <PaymentDialogs actions={actions} />
  </>
}
