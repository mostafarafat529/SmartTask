import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import LoadingState from '../common/LoadingState'

const tooltipStyle = {
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  color: '#0F172A',
  fontSize: '12px',
}

function normalizeData(data) {
  return (data || [])
    .filter((item) => item && (item.day || item.label))
    .map((item) => ({
      day: item.day || item.label,
      planned: Number(item.planned) || 0,
      completed: Number(item.completed) || 0,
    }))
}

function WeeklyActivityChart({ data = [], loading = false, height = 224 }) {
  if (loading) {
    return <LoadingState label="Loading activity data..." />
  }

  const chartData = normalizeData(data)

  if (!chartData.length) {
    return (
      <div
        className="flex items-center justify-center text-sm text-[#64748B]"
        style={{ minHeight: height }}
      >
        No activity data available yet.
      </div>
    )
  }

  return (
    <div>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <BarChart data={chartData} barGap={4} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 12 }} tickLine={false} />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F8FAFC' }} />
            <Bar dataKey="planned" name="Planned" fill="#BFDBFE" radius={[4, 4, 0, 0]} />
            <Bar dataKey="completed" name="Completed" fill="#2563EB" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
          <span>Completed</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#BFDBFE]" />
          <span>Planned</span>
        </span>
      </div>
    </div>
  )
}

export default WeeklyActivityChart
