import { useState } from 'react'
import { Button, Feedback, Field, Modal } from '../common/ui.jsx'
import { useIdempotentMutation } from '../../hooks/useIdempotentMutation.js'
import { amountInput, amountMinor, methods, money } from '../../utils/format.js'

const methodOptions = Object.entries(methods).map(([value, label]) => ({ value, label }))
const outcomes = [
  { value: 'SUCCESS', label: 'Success' },
  { value: 'FAILURE', label: 'Failure' }
]
const actions = {
  create: { title: 'New payment', submit: 'Create payment' },
  process: { title: 'Process payment', submit: 'Process payment' },
  refund: { title: 'Issue refund', submit: 'Issue refund' }
}

export function usePaymentActions(onSuccess) {
  const [dialog, setDialog] = useState(null)
  const [message, setMessage] = useState('')
  const mutate = useIdempotentMutation()

  function open(type, payment) {
    setMessage('')
    setDialog({ type, payment })
  }

  async function submit(values) {
    const { type, payment } = dialog
    if (type === 'create') {
      await mutate('/payments', {
        amountMinor: amountMinor(values.amount),
        customerEmail: values.customerEmail.trim().toLowerCase(),
        description: values.description.trim(),
        paymentMethod: values.paymentMethod
      })
      setMessage('Payment created.')
    } else if (type === 'process') {
      const result = await mutate(`/payments/${payment.id}/process`, { outcome: values.outcome })
      setMessage(result.status === 'SUCCEEDED' ? 'Payment succeeded.' : 'Simulated decline recorded.')
    } else {
      const amount = amountMinor(values.amount)
      if (amount > payment.remainingRefundableMinor) {
        throw new Error('The refund exceeds the remaining refundable amount.')
      }
      await mutate(`/payments/${payment.id}/refunds`, { amountMinor: amount, reason: values.reason.trim() })
      setMessage('Refund issued.')
    }
    setDialog(null)
    onSuccess()
  }

  return { dialog, message, open, submit, close: () => setDialog(null) }
}

export function PaymentDialogs({ actions: state }) {
  if (!state.dialog) return null
  return <PaymentDialog {...state.dialog} onClose={state.close} onSubmit={state.submit} />
}

function PaymentDialog({ type, payment, onClose, onSubmit }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const action = actions[type]

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      await onSubmit(values)
    } catch (error) {
      setError(error.code === 'NETWORK_ERROR'
        ? 'Connection interrupted. Retry with the same details to reuse the original request key.'
        : error.message)
    } finally {
      setBusy(false)
    }
  }

  return <Modal title={action.title} onClose={() => { if (!busy) onClose() }}>
    <form className="stack" onSubmit={submit}>
      {type === 'create' && <>
        <Field label="Amount (INR)" name="amount" inputMode="decimal" placeholder="499.50" required />
        <Field label="Customer email" name="customerEmail" type="email" maxLength={254} required />
        <Field label="Payment method" name="paymentMethod" options={methodOptions} />
        <Field label="Description (optional)" multiline name="description" maxLength={500} rows={3} />
      </>}
      {type === 'process' && <>
        <p className="muted">Choose an outcome for the simulated {money(payment.amountMinor)} payment.</p>
        <Field label="Simulated outcome" name="outcome" options={outcomes} />
      </>}
      {type === 'refund' && <>
        <p className="muted">Remaining refundable amount <strong>{money(payment.remainingRefundableMinor)}</strong></p>
        <Field label="Refund amount (INR)" name="amount" defaultValue={amountInput(payment.remainingRefundableMinor)} inputMode="decimal" required />
        <Field label="Reason" multiline name="reason" rows={3} maxLength={500} required />
      </>}
      <Feedback error={error} />
      <div className="modal-actions">
        <Button tone="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button type="submit" disabled={busy}>{busy ? 'Working…' : action.submit}</Button>
      </div>
    </form>
  </Modal>
}

export function PaymentButtons({ actions, payment, tone = 'secondary' }) {
  return <>
    {payment.status === 'CREATED' && <Button tone={tone} onClick={() => actions.open('process', payment)}>Process</Button>}
    {payment.remainingRefundableMinor > 0 && <Button tone={tone} onClick={() => actions.open('refund', payment)}>Refund</Button>}
  </>
}
