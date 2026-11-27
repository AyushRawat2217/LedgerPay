import { Clipboard, Play, Repeat2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Empty, Feedback, Field, PageHeader, Section } from '../components/common/ui.jsx'
import { requestRaw } from '../services/api.js'
import { endpoint, operations, runScenario, scenarios } from '../services/sandbox.js'

const pretty = value => value === undefined ? '' : JSON.stringify(value, null, 2)
const initial = { operation: 'create', id: '', body: pretty(operations.create.example), key: '' }
const methods = ['GET', 'POST'].map(value => ({ value, label: value }))

export default function Sandbox() {
  const [draft, setDraft] = useState(initial)
  const [response, setResponse] = useState(null)
  const [history, setHistory] = useState([])
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState({})
  const selection = operations[draft.operation]
  const options = Object.entries(operations).filter(([, item]) => item.method === selection.method)
    .map(([value, item]) => ({ value, label: item.path }))

  function changeOperation(operation) {
    setDraft(current => ({ ...current, operation, body: pretty(operations[operation].example), key: '' }))
  }

  async function execute(operation, id, body, key) {
    const path = endpoint(operation, id)
    const { method } = operations[operation]
    const entry = { operation, id, body: pretty(body), key }
    setDraft(entry)
    const result = await requestRaw(path, { method, body, key })
    const record = { ...result, method, path, draft: entry, id: crypto.randomUUID() }
    setResponse(record)
    setHistory(items => [record, ...items].slice(0, 15))
    return record
  }

  async function working(action) {
    if (busy) return
    setBusy(true)
    setFeedback({})
    try {
      await action()
    } catch (error) {
      setFeedback({ error: error.message })
    } finally {
      setBusy(false)
    }
  }

  function send(event) {
    event.preventDefault()
    working(async () => {
      let body
      if (draft.body && selection.method === 'POST') {
        try {
          body = JSON.parse(draft.body)
        } catch {
          throw new Error('Enter valid JSON before sending the request.')
        }
      }
      await execute(draft.operation, draft.id.trim(), body, draft.key.trim())
    })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(pretty(response.result))
      setFeedback({ message: 'Response copied.' })
    } catch {
      setFeedback({ error: 'Clipboard access is unavailable. Select the response text to copy it.' })
    }
  }

  return <>
    <PageHeader title="API Sandbox" description="Send requests to LedgerPay and inspect their results in your merchant account." />
    <Feedback {...feedback} />
    <Section title="Test scenarios">
      <div className="scenario-list panel-body">
        {Object.entries(scenarios).map(([name, title]) => <Button key={name} tone="secondary" disabled={busy}
          onClick={() => working(async () => {
            const message = await runScenario(name, execute)
            setFeedback({ message })
          })}><Play size={14} aria-hidden="true" />{title}</Button>)}
      </div>
    </Section>
    <div className="sandbox-grid">
      <Section title="Request">
        <form className="stack panel-body" onSubmit={send}>
          <div className="request-fields">
            <Field label="HTTP method" value={selection.method} options={methods} disabled={busy}
              onChange={event => changeOperation(Object.keys(operations).find(key => operations[key].method === event.target.value))} />
            <Field label="Endpoint" value={draft.operation} options={options} disabled={busy}
              onChange={event => changeOperation(event.target.value)} />
          </div>
          {selection.path.includes(':id') && <Field label="Payment ID" value={draft.id} required disabled={busy}
            onChange={event => setDraft({ ...draft, id: event.target.value })} />}
          {selection.method === 'POST' && <>
            <Field label="Idempotency-Key" value={draft.key} maxLength={128} disabled={busy}
              onChange={event => setDraft({ ...draft, key: event.target.value })}>
              <small>Send the same body and key again to test replay.</small>
            </Field>
            <Button tone="secondary" disabled={busy} onClick={() => setDraft({ ...draft, key: crypto.randomUUID() })}>
              <Repeat2 size={16} aria-hidden="true" />Generate key
            </Button>
            <Field label="JSON request body" className="code-input" multiline rows={9} spellCheck={false}
              value={draft.body} disabled={busy} onChange={event => setDraft({ ...draft, body: event.target.value })} />
          </>}
          <Button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send Request'}</Button>
        </form>
      </Section>
      <Section title="Response" action={response && <Button tone="ghost" disabled={busy} onClick={copy}>
        <Clipboard size={16} aria-hidden="true" /> Copy response
      </Button>}>
        {response ? <div className="panel-body stack">
          <div className="response-meta" aria-live="polite">
            <span className={response.status < 400 ? 'response-ok' : 'response-error'}>HTTP {response.status}</span>
            <span>{response.duration} ms</span>
            {response.replayed && <span>Idempotency replay</span>}
          </div>
          <pre className="code" tabIndex={0}>{pretty(response.result)}</pre>
        </div> : <Empty title="No response yet">Send a request or run a scenario.</Empty>}
      </Section>
    </div>
    <Section title="Recent requests">
      {history.length ? <ol className="request-history">
        {history.map(item => <li key={item.id}><button type="button" disabled={busy} onClick={() => {
          setResponse(item)
          setDraft(item.draft)
          setFeedback({})
        }}>
          <strong>{item.method}</strong><span>{item.path}</span>
          <span>{item.status}{item.replayed ? ' · replay' : ''}</span><span>{item.duration} ms</span>
        </button></li>)}
      </ol> : <Empty title="No requests in this session" />}
    </Section>
  </>
}
