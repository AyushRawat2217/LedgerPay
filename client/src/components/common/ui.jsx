import { useEffect, useRef } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, FlaskConical, Inbox, Shield, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { label } from '../../utils/format.js'

export function Brand() {
  return <Link className="brand" to="/" aria-label="LedgerPay home">
    <span className="brand-mark"><Shield size={20} strokeWidth={2.4} /></span>
    <span>Ledger<span className="brand-accent">Pay</span></span>
  </Link>
}

export function TestMode() {
  return <span className="test-mode"><FlaskConical size={14} aria-hidden="true" /> Test Mode</span>
}

export function Button({ children, tone = 'primary', type = 'button', ...props }) {
  return <button className={`button button-${tone}`} type={type} {...props}>{children}</button>
}

export function ButtonLink({ to, children, tone = 'primary' }) {
  return <Link className={`button button-${tone}`} to={to}>{children}</Link>
}

export function Feedback({ error, message }) {
  if (error) return <p className="feedback feedback-error" role="alert">{error}</p>
  if (message) return <p className="feedback feedback-success" role="status">{message}</p>
  return null
}

export function Loading({ text = 'Loading…' }) {
  return <p className="loading" role="status"><span aria-hidden="true" />{text}</p>
}

export function Empty({ title, children }) {
  return <div className="empty">
    <Inbox size={24} aria-hidden="true" />
    <h3>{title}</h3>
    {children && <p>{children}</p>}
  </div>
}

export function RequestState({ state, children }) {
  if (state.loading) return <Loading />
  if (state.error) return <div>
    <Feedback error={state.error} />
    <Button tone="secondary" onClick={state.refresh}>Try again</Button>
  </div>
  return children(state.data)
}

export function Status({ value }) {
  return <span className={`status status-${value.toLowerCase()}`}><i aria-hidden="true" />{label(value)}</span>
}

export function Field({ label: title, options, multiline, children, ...props }) {
  return <label className="field">
    <span>{title}</span>
    {options ? <select {...props}>{options.map(option => (
      <option key={option.value} value={option.value}>{option.label}</option>
    ))}</select> : multiline ? <textarea {...props} /> : <input {...props} />}
    {children}
  </label>
}

export function PageHeader({ title, description, children }) {
  return <header className="page-heading">
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {children && <div className="heading-actions">{children}</div>}
  </header>
}

export function Section({ title, action, children, className = '' }) {
  return <section className={`panel ${className}`}>
    <div className="panel-heading"><h2>{title}</h2>{action}</div>
    {children}
  </section>
}

export function Table({ columns, rows, empty = 'No records to show' }) {
  if (!rows.length) return <Empty title={empty} />
  return <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable table">
    <table>
      <thead><tr>{columns.map(({ title }) => <th key={title} scope="col">{title}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>
        {columns.map(({ title, render }) => <td key={title}>{render(row)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>
}

export function Pagination({ result, onPage }) {
  const lastPage = Math.min(100000, Math.max(1, Math.ceil(result.total / result.limit)))
  return <nav className="pagination" aria-label="Pagination">
    <span>{result.total} {result.total === 1 ? 'result' : 'results'}</span>
    <div>
      <Button tone="secondary" aria-label="Previous page" disabled={result.page <= 1} onClick={() => onPage(result.page - 1)}><ChevronLeft size={16} /></Button>
      <span>Page {result.page} of {lastPage}</span>
      <Button tone="secondary" aria-label="Next page" disabled={result.page >= lastPage} onClick={() => onPage(result.page + 1)}><ChevronRight size={16} /></Button>
    </div>
  </nav>
}

export function Modal({ title, onClose, children }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  return <dialog ref={dialogRef} className="modal" aria-label={title} onCancel={event => {
    event.preventDefault()
    onClose()
  }}>
    <header><h2>{title}</h2><Button tone="ghost" aria-label="Close dialog" onClick={onClose}><X size={21} /></Button></header>
    {children}
  </dialog>
}

export function TextLink({ to, children }) {
  return <Link to={to} className="text-link">{children}<ArrowRight size={15} aria-hidden="true" /></Link>
}
