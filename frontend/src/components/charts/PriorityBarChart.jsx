import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import LoadingState from '../common/LoadingState'

const priorityColors = {
  low: '#16A34A',
  medium: '#2563EB',
  high: '#0F172A',
}

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

const tooltipStyle = {
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  color: '#0F172A',
  fontSize: '12px',
}

function normalizeData(data) {
  return (data || [])
    .filter((item) => item && (item.priority || item.label || item.name))
    .map((item) => {
      const key = (item.priority || item.label || item.name || '').toString().toLowerCase()
      return {
        key,
        name: item.label || priorityLabels[key] || item.name || key,
        count: Number(item.count ?? item.value) || 0,
      }
    })
}

function PriorityBarChart({ data = [], loading = false, height = 224 }) {
  if (loading) {
    return <LoadingState label="Loading priority data..." />
  }

  const chartData = normalizeData(data)

  if (!chartData.length) {
    return (
      <div
        className="flex items-center justify-center text-sm text-[#64748B]"
        style={{ minHeight: height }}
      >
        No priority data available yet.
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} tickLine={false} />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#94A3B8', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F8FAFC' }} />
          <Bar dataKey="count" name="Tasks" radius={[6, 6, 0, 0]}>
            {chartData.map((item) => (
              <Cell key={item.key || item.name} fill={priorityColors[item.key] || '#2563EB'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default PriorityBarChart
