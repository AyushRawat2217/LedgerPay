import { Link } from 'react-router-dom'
import { Status, Table } from '../common/ui.jsx'
import { formatDate, label, money, shortId } from '../../utils/format.js'

export function PaymentLink({ id }) {
  return <Link className="record-link" title={id} to={`/payments/${id}`}>{shortId(id)}</Link>
}

const transactionColumns = [
  { title: 'Transaction ID', render: item => <span className="record-id" title={item.id}>{shortId(item.id)}</span> },
  { title: 'Payment ID', render: item => <PaymentLink id={item.paymentId} /> },
  { title: 'Operation', render: item => label(item.type) },
  { title: 'Amount', render: item => <strong>{money(item.amountMinor)}</strong> },
  { title: 'Result', render: item => <Status value={item.status} /> },
  { title: 'Failure reason', render: item => item.failureReason || '—' },
  { title: 'Date (UTC)', render: item => formatDate(item.createdAt) }
]

const refundColumns = [
  { title: 'Refund ID', render: item => <span className="record-id" title={item.id}>{shortId(item.id)}</span> },
  { title: 'Payment ID', render: item => <PaymentLink id={item.paymentId} /> },
  { title: 'Amount', render: item => <strong>{money(item.amountMinor)}</strong> },
  { title: 'Reason', render: item => <span className="wrap-cell">{item.reason}</span> },
  { title: 'Status', render: item => <Status value={item.status} /> },
  { title: 'Remaining', render: item => money(item.remainingRefundableMinor) },
  { title: 'Date (UTC)', render: item => formatDate(item.createdAt) }
]

export function TransactionTable({ rows }) {
  return <Table columns={transactionColumns} rows={rows} empty="No transactions match this view" />
}

export function RefundTable({ rows, action }) {
  const columns = action ? [...refundColumns, { title: 'Actions', render: action }] : refundColumns
  return <Table columns={columns} rows={rows} empty="No refunds match this view" />
}
