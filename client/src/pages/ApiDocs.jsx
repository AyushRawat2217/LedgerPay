import { Link } from 'react-router-dom'
import { ButtonLink, PageHeader, Section } from '../components/common/ui.jsx'

const groups = [
  ['Authentication', [
    ['POST', '/auth/register', 'name, email, businessName, password, confirmPassword → merchant profile + cookie'],
    ['POST', '/auth/login', 'email, password → merchant profile + cookie'],
    ['POST', '/auth/logout', 'Revoke merchant sessions and clear the cookie'],
    ['GET', '/auth/me', 'Current merchant profile'],
    ['PATCH', '/auth/profile', 'name, businessName → updated profile'],
    ['PATCH', '/auth/password', 'currentPassword, password, confirmPassword → updated profile + refreshed cookie']
  ]],
  ['Payments', [
    ['POST', '/payments', 'amountMinor, customerEmail, paymentMethod, optional description and currency → payment (201)'],
    ['GET', '/payments', 'Filter by status, date, payment ID or customer email'],
    ['GET', '/payments/:id', 'Payment, transactions and refunds'],
    ['POST', '/payments/:id/process', 'outcome: SUCCESS or FAILURE → updated payment'],
    ['GET', '/payments/:id/events', 'Ordered lifecycle events'],
    ['POST', '/payments/:id/refunds', 'amountMinor, reason → refund (201)']
  ]],
  ['Reports and system', [
    ['GET', '/refunds', 'Filter by paymentId, date or text search'],
    ['GET', '/refunds/:id', 'Refund, current payment status and remaining balance'],
    ['GET', '/transactions', 'Filter by paymentId, type, status, date or text search'],
    ['GET', '/transactions/:id', 'Transaction details'],
    ['GET', '/transactions/export', 'CSV with the matching transactions'],
    ['GET', '/dashboard/summary', 'Created payment statuses and accounting totals by UTC date'],
    ['GET', '/dashboard/activity', 'Eight most recent transactions within the date range'],
    ['GET', '/health', 'API and database health']
  ]]
]

const errors = [
  ['400', 'VALIDATION_ERROR, INVALID_JSON, INVALID_DATE_RANGE, INCORRECT_PASSWORD, EXPORT_TOO_LARGE', 'Correct the input.'],
  ['401', 'AUTH_REQUIRED, INVALID_CREDENTIALS', 'Sign in or check your credentials.'],
  ['403', 'CSRF_REJECTED', 'Send the request marker from the configured origin.'],
  ['404', 'NOT_FOUND, PAYMENT_NOT_FOUND, REFUND_NOT_FOUND, TRANSACTION_NOT_FOUND', 'Check the ID and merchant account.'],
  ['409', 'IDEMPOTENCY_CONFLICT, INVALID_PAYMENT_STATUS, REFUND_EXCEEDS_REMAINING, EMAIL_IN_USE, SESSION_CHANGED', 'Check the key, payment status or remaining amount.'],
  ['413', 'BODY_TOO_LARGE', 'Keep JSON bodies within 32 KB.'],
  ['429', 'RATE_LIMITED', 'Wait before trying again.'],
  ['500', 'INTERNAL_ERROR', 'Retry an uncertain mutation with its original key.'],
  ['503', 'DATABASE_UNAVAILABLE', 'Check whether PostgreSQL is reachable.']
]

const exampleId = '10f618b8-5e58-4c68-a50b-db0a9a301e82'
const exampleResponse = {
  success: true,
  data: { id: exampleId, amountMinor: 49950, currency: 'INR', customerEmail: 'customer@example.test',
    description: '', paymentMethod: 'UPI', status: 'CREATED', refundedAmountMinor: 0, remainingRefundableMinor: 0,
    createdAt: '2026-01-01T09:00:00.000Z', updatedAt: '2026-01-01T09:00:00.000Z' },
  message: 'Payment created.'
}

const commands = [
  'BASE_URL=http://127.0.0.1:5173/api/v1',
  '',
  'curl -c ledgerpay.cookies -X POST "$BASE_URL/auth/login" \\',
  "  -H 'X-LedgerPay-Request: 1' -H 'Content-Type: application/json' \\",
  '  -d \'{"email":"merchant@example.test","password":"YOUR_SANDBOX_PASSWORD"}\'',
  '',
  'curl -b ledgerpay.cookies -X POST "$BASE_URL/payments" \\',
  "  -H 'X-LedgerPay-Request: 1' -H 'Content-Type: application/json' \\",
  "  -H 'Idempotency-Key: create-payment-example-1' \\",
  '  -d \'{"amountMinor":49950,"customerEmail":"customer@example.test","paymentMethod":"UPI"}\''
].join('\n')

export default function ApiDocs({ embedded = false }) {
  const Container = embedded ? 'div' : 'main'
  return <Container className="docs-page">
    <PageHeader title="API Documentation" description="LedgerPay REST API v1">
      <ButtonLink to="/sandbox" tone="secondary">Open Sandbox</ButtonLink>
    </PageHeader>
    <Section title="Base URL and authentication">
      <div className="panel-body docs-copy">
        <p>Send requests to <code>/api/v1</code> on the LedgerPay origin. The local development base URL is <code>http://127.0.0.1:5173/api/v1</code>.</p>
        <p>Registration and login return a merchant profile and set a 30-minute HttpOnly JWT cookie. Keep the cookie with subsequent requests. Include <code>X-LedgerPay-Request: 1</code> on every mutation and send browser requests from the configured origin.</p>
        <p>Payment and refund amounts are integer paise. The supported range is 1 to 100000000 and the supported currency is INR. Payment methods are <code>CARD</code>, <code>UPI</code> and <code>NET_BANKING</code>.</p>
      </div>
    </Section>
    <Section title="Idempotency">
      <div className="panel-body docs-copy">
        <p>Set <code>Idempotency-Key</code> on payment creation, processing and refunds. Keys accept 1–128 printable characters without spaces. Use a new key for each intended operation. Retry an uncertain request with the original key and body.</p>
        <p>LedgerPay returns the stored status and body on replay and sets <code>Idempotency-Replayed: true</code>. Changing the normalized data or target payment under the same key returns HTTP 409. Keys are scoped to the merchant and operation.</p>
      </div>
    </Section>
    <Section title="Endpoints">
      <div className="panel-body docs-copy">
        {groups.map(([name, rows]) => <div key={name}>
          <h3>{name}</h3>
          <div className="table-scroll"><table className="docs-table">
            <thead><tr><th>Method</th><th>Path</th><th>Input and result</th></tr></thead>
            <tbody>{rows.map(([method, path, description]) => <tr key={method + path}>
              <td><strong>{method}</strong></td><td><code>{path}</code></td><td>{description}</td>
            </tr>)}</tbody>
          </table></div>
        </div>)}
        <p>List requests accept <code>page</code>, <code>limit</code> (1–100), <code>sort</code> (asc or desc), <code>search</code>, <code>from</code> and <code>to</code>. Date bounds are inclusive UTC dates in YYYY-MM-DD format. Lists return <code>{'{ items, page, limit, total }'}</code> in <code>data</code>.</p>
        <p>Transaction types are <code>PAYMENT_PROCESSING</code> and <code>REFUND</code>. Transaction results are <code>SUCCEEDED</code> and <code>FAILED</code>. Dashboard amount totals are strings of integer paise.</p>
      </div>
    </Section>
    <Section title="Example cURL requests">
      <div className="panel-body docs-copy">
        <p><Link to="/register">Register a merchant</Link> and substitute its sandbox email and password.</p>
        <pre className="code" tabIndex={0}>{commands}</pre>
      </div>
    </Section>
    <Section title="Example JSON response">
      <div className="panel-body"><pre className="code" tabIndex={0}>{JSON.stringify(exampleResponse, null, 2)}</pre></div>
    </Section>
    <Section title="HTTP status and errors">
      <div className="panel-body docs-copy">
        <p>Reads, processing and account updates return HTTP 200. Payment, refund and merchant creation return HTTP 201. Error responses include an error code, readable message and optional field details.</p>
        <pre className="code" tabIndex={0}>{JSON.stringify({
          success: false, error: { code: 'INVALID_PAYMENT_STATUS', message: 'Only created payments can be processed.' }
        }, null, 2)}</pre>
        <div className="table-scroll"><table className="docs-table">
          <thead><tr><th>HTTP</th><th>Example codes</th><th>Resolution</th></tr></thead>
          <tbody>{errors.map(([status, codes, action]) => <tr key={status}><td>{status}</td><td>{codes}</td><td>{action}</td></tr>)}</tbody>
        </table></div>
      </div>
    </Section>
  </Container>
}
