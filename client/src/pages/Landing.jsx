import { ArrowDown, ArrowRight, ArrowLeftRight, Braces, Check, CreditCard, FlaskConical, LayoutDashboard, Repeat2, RotateCcw } from 'lucide-react'
import { ButtonLink } from '../components/common/ui.jsx'

const features = [
  { title: 'Payment processing', icon: CreditCard, text: 'Create INR payments with simulated card, UPI or net banking. Choose the outcome and inspect every status change.' },
  { title: 'Full and partial refunds', icon: RotateCcw, text: 'Issue refunds against successful payments and see each adjustment in the ledger.' },
  { title: 'Idempotent requests', icon: Repeat2, text: 'Replay a request with the same key and verify that LedgerPay returns the original result.' },
  { title: 'Developer APIs', icon: Braces, text: 'Send live requests from the API sandbox and inspect their HTTP status, JSON and response time.' }
]

function DashboardPreview() {
  return <div className="preview-frame" aria-label="Preview of the LedgerPay dashboard">
    <div className="preview-top"><span /><span /><span /><p>LedgerPay dashboard</p></div>
    <div className="preview-app">
      <div className="preview-sidebar">
        <span><LayoutDashboard size={16} /> Overview</span><span><CreditCard size={16} /> Payments</span>
        <span><ArrowLeftRight size={16} /> Transactions</span><span><RotateCcw size={16} /> Refunds</span>
      </div>
      <div className="preview-content">
        <div><strong>Overview</strong><span><FlaskConical size={12} /> Test Mode</span></div>
        <div className="preview-stats"><p>Payment volume</p><p>Success rate</p><p>Total refunds</p></div>
        <div className="preview-chart"><strong>Payment volume over time</strong><p>Activity appears after a payment is processed.</p></div>
      </div>
    </div>
  </div>
}

export default function Landing() {
  return <main>
    <section className="hero">
      <div className="hero-copy">
        <h1>Build, test and understand payment workflows.</h1>
        <p>Simulate payments and refunds, inspect the ledger, and test the API with predictable outcomes.</p>
        <div className="hero-actions"><ButtonLink to="/register">Get Started <ArrowRight size={17} /></ButtonLink>
          <ButtonLink to="/sandbox" tone="secondary"><FlaskConical size={17} /> Explore Sandbox</ButtonLink></div>
        <a className="hero-jump" href="#workflow"><ArrowDown size={16} /> See the workflow</a>
      </div>
      <DashboardPreview />
    </section>
    <section className="landing-features" aria-label="LedgerPay features">
      {features.map(({ title, icon: Icon, text }) => <article key={title}>
        <span className="feature-icon"><Icon size={21} aria-hidden="true" /></span>
        <h2>{title}</h2><p>{text}</p>
      </article>)}
    </section>
    <section className="workflow" id="workflow">
      <div><h2>Follow a payment from request to ledger</h2><p>Each operation records its outcome in PostgreSQL so you can inspect how balances and lifecycle events change.</p></div>
      <ol>
        <li><Check size={17} aria-hidden="true" /><span><strong>Create a payment</strong><small>Set an amount and a simulated payment method.</small></span></li>
        <li><Check size={17} aria-hidden="true" /><span><strong>Process it</strong><small>Choose success or failure and inspect the transaction.</small></span></li>
        <li><Check size={17} aria-hidden="true" /><span><strong>Issue a refund</strong><small>Return some or all of a successful payment.</small></span></li>
      </ol>
    </section>
  </main>
}
