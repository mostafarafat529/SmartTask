import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import LoadingState from '../common/LoadingState'

const priorityColors = {
  high: '#0F172A',
  medium: '#60A5FA',
  low: '#2563EB',
}

const tooltipStyle = {
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  color: '#0F172A',
  fontSize: '12px',
}

function normalizeData(data) {
  return (data || [])
    .filter((item) => item && (item.label || item.name))
    .map((item) => ({
      name: item.label || item.name,
      value: Number(item.count ?? item.value) || 0,
    }))
}

function PriorityDistributionChart({ data = [], loading = false, height = 176 }) {
  if (loading) {
    return <LoadingState label="Loading priority data..." />
  }

  const chartData = normalizeData(data)
  const total = chartData.reduce((sum, item) => sum + item.value, 0)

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
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative shrink-0" style={{ width: height, height }}>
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
                <Cell
                  key={item.name}
                  fill={priorityColors[item.name.toLowerCase()] || '#2563EB'}
                />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold tabular-nums text-[#0F172A]">{total}</span>
          <span className="text-[11px] font-medium text-[#64748B]">Total Tasks</span>
        </div>
      </div>

      <div className="w-full flex-1 space-y-2">
        {chartData.map((item) => {
          const percentage = total ? Math.round((item.value / total) * 100) : 0

          return (
            <div
              key={item.name}
              className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs"
            >
              <span className="inline-flex items-center gap-2 font-medium text-[#0F172A]">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{
                    backgroundColor: priorityColors[item.name.toLowerCase()] || '#2563EB',
                  }}
                />
                <span>{item.name}</span>
              </span>
              <span className="font-mono tabular-nums text-[#64748B]">
                {item.value} · {percentage}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default PriorityDistributionChart
