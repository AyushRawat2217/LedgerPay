import { Activity, ArrowDownLeft, CircleCheck, CircleX, Plus, RotateCcw, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Filters } from '../components/common/Filters.jsx'
import { Button, Feedback, PageHeader, RequestState, Section, TextLink } from '../components/common/ui.jsx'
import { StatusChart, VolumeChart } from '../components/dashboard/Charts.jsx'
import { TransactionTable } from '../components/payments/LedgerTables.jsx'
import { PaymentDialogs, usePaymentActions } from '../components/payments/PaymentDialogs.jsx'
import { useRequest } from '../hooks/useRequest.js'
import { apiPath } from '../services/api.js'
import { money } from '../utils/format.js'

function Summary({ data }) {
  const stats = [
    { label: 'Total payment volume', value: money(data.totalVolumeMinor), icon: Wallet },
    { label: 'Successful payments', value: data.successfulPayments, icon: CircleCheck, tone: 'green' },
    { label: 'Failed payments', value: data.failedPayments, icon: CircleX, tone: 'red' },
    { label: 'Total refunds', value: money(data.refundedVolumeMinor), detail: `${data.totalRefunds} issued`, icon: RotateCcw },
    { label: 'Payment success rate', value: `${data.successRate}%`, icon: Activity },
    { label: 'Net payment volume', value: money(data.netVolumeMinor), icon: ArrowDownLeft }
  ]

  return <>
    <dl className="stat-grid">{stats.map(({ label, value, detail, icon: Icon, tone }) => <div className="stat" key={label}>
      <div><dt>{label}</dt><dd>{value}{detail && <small>{detail}</small>}</dd></div>
      <span className={`stat-icon ${tone || ''}`}><Icon size={20} aria-hidden="true" /></span>
    </div>)}</dl>
    <div className="chart-grid"><VolumeChart timeline={data.timeline} /><StatusChart distribution={data.distribution} /></div>
  </>
}

export default function Dashboard() {
  const [range, setRange] = useState({})
  const summary = useRequest(apiPath('/dashboard/summary', range))
  const activity = useRequest(apiPath('/dashboard/activity', range))
  const actions = usePaymentActions(() => {
    summary.refresh()
    activity.refresh()
  })

  return <>
    <PageHeader title="Overview" description="Monitor your sandbox payments and refunds.">
      <Button onClick={() => actions.open('create')}><Plus size={18} /> New Payment</Button>
    </PageHeader>
    <Feedback message={actions.message} />
    <div className="panel dashboard-filter"><Filters values={range} onApply={setRange} showSort={false} /></div>
    <RequestState state={summary}>{data => <Summary data={data} />}</RequestState>
    <Section title="Recent transaction activity" action={<TextLink to="/transactions">View transactions</TextLink>}>
      <RequestState state={activity}>{rows => <TransactionTable rows={rows} />}</RequestState>
    </Section>
    <PaymentDialogs actions={actions} />
  </>
}
