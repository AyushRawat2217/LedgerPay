import { Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import { Empty, Section } from '../common/ui.jsx'
import { formatShortDate, label, money } from '../../utils/format.js'

const colors = {
  CREATED: '#98a5bc', PROCESSING: '#d68a29', SUCCEEDED: '#12916e',
  FAILED: '#d44c56', PARTIALLY_REFUNDED: '#6e6add', REFUNDED: '#498aca'
}

export function VolumeChart({ timeline }) {
  const points = timeline.map(point => ({ ...point, chartAmount: Number(point.volumeMinor) / 100 }))
  return <Section title="Payment volume over time">
    {points.length ? <div className="chart" aria-label="Daily successful payment volume" role="img">
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={points} margin={{ top: 12, right: 16, left: 4, bottom: 3 }}>
          <CartesianGrid stroke="#e8edf4" vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatShortDate} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={value => `₹${value.toLocaleString('en-IN')}`} tick={{ fontSize: 11 }} width={80} axisLine={false} tickLine={false} />
          <Tooltip labelFormatter={formatShortDate} formatter={(_value, _name, item) => [money(item.payload.volumeMinor), 'Volume']} />
          <Line dataKey="chartAmount" stroke="#4559d5" strokeWidth={3} dot={{ r: 3 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div> : <Empty title="No payment volume yet">Successful payments will appear here.</Empty>}
  </Section>
}

export function StatusChart({ distribution }) {
  const records = distribution.map(item => ({ ...item, name: label(item.status) }))
  return <Section title="Payment status">
    {records.length ? <div className="status-chart">
      <div className="chart" aria-label="Distribution of payment statuses" role="img">
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={records} dataKey="count" innerRadius={49} outerRadius={71} paddingAngle={3} isAnimationActive={false}>
              {records.map(item => <Cell key={item.status} fill={colors[item.status]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="chart-legend">{records.map(item => <li key={item.status}>
        <i style={{ backgroundColor: colors[item.status] }} />{item.name}<strong>{item.count}</strong>
      </li>)}</ul>
    </div> : <Empty title="No payments in this range" />}
  </Section>
}
