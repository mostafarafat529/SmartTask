const toneClasses = {
  blue: 'bg-[#EFF6FF] text-[#2563EB]',
  success: 'bg-[#F0FDF4] text-[#16A34A]',
  warning: 'bg-[#FFFBEB] text-[#D97706]',
  neutral: 'bg-[#F1F5F9] text-[#475569]',
}

function StatCard({ label, value, subtitle, icon: Icon, tone = 'blue' }) {
  return (
    <article className="rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#64748B]">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums tracking-tight text-[#0F172A]">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${toneClasses[tone] || toneClasses.blue}`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-xs text-[#64748B]">{subtitle}</p>
    </article>
  )
}

export default StatCard
