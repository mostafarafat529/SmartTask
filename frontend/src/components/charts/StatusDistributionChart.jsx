import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import LoadingState from '../common/LoadingState'

const statusColors = {
  pending: '#F59E0B',
  'in-progress': '#2563EB',
  completed: '#16A34A',
}

const statusLabels = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
}

const tooltipStyle = {
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  color: '#0F172A',
  fontSize: '12px',
}

function normalizeData(data) {
  return (data || [])
    .filter((item) => item && (item.status || item.label || item.name))
    .map((item) => {
      const key = item.status || String(item.label || item.name || '').toLowerCase()
      return {
        key,
        name: item.label || statusLabels[key] || item.name || key,
        value: Number(item.count ?? item.value) || 0,
      }
    })
}

function StatusDistributionChart({ data = [], loading = false, height = 176 }) {
  if (loading) {
    return <LoadingState label="Loading status data..." />
  }

  const chartData = normalizeData(data)
  const total = chartData.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: height, height }}>
        {chartData.length ? (
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius="55%"
                outerRadius="82%"
                paddingAngle={2}
              >
                {chartData.map((item) => (
                  <Cell key={item.key || item.name} fill={statusColors[item.key] || '#2563EB'} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-full border border-dashed border-[#E2E8F0] text-sm text-[#64748B]">
            No data
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold tabular-nums text-[#0F172A]">{total}</span>
          <span className="text-[11px] font-medium text-[#64748B]">Total Tasks</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2">
        {chartData.length === 0 ? (
          <p className="text-sm text-[#64748B]">No status data available yet.</p>
        ) : (
          chartData.map((item) => {
            const percentage = total ? Math.round((item.value / total) * 100) : 0
            const color = statusColors[item.key] || '#2563EB'

            return (
              <div
                key={item.key || item.name}
                className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
              >
                <span className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
                  <span>{item.name}</span>
                </span>
                <span className="font-mono tabular-nums text-[#64748B]">
                  {item.value} ({percentage}%)
                </span>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default StatusDistributionChart
