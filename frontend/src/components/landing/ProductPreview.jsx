import {
  FiBarChart2,
  FiCheckCircle,
  FiCpu,
  FiGrid,
  FiList,
  FiPlus,
  FiSearch,
} from 'react-icons/fi'
import PriorityBadge from '../tasks/PriorityBadge'
import StatusBadge from '../tasks/StatusBadge'

const sidebarItems = [
  { label: 'Dashboard', icon: FiGrid, active: true },
  { label: 'My Tasks', icon: FiList, active: false },
  { label: 'AI Assistant', icon: FiCpu, active: false },
  { label: 'Analytics', icon: FiBarChart2, active: false },
]

function MiniMetric({ label }) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
      <p className="truncate text-[10px] font-medium text-[#64748B]">{label}</p>
      <p className="mt-1 font-display text-base font-bold text-[#0F172A]">—</p>
    </div>
  )
}

function PreviewTask({ title, priority, status }) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5">
      <p className="truncate text-[11px] font-semibold text-[#0F172A]">{title}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-1">
        <PriorityBadge priority={priority} />
        <StatusBadge status={status} />
      </div>
    </div>
  )
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div
        className="absolute -inset-5 rounded-[2rem] bg-[#DBEAFE]/70 blur-2xl"
        aria-hidden="true"
      />

      <div
        role="img"
        aria-label="Illustrative preview of the SmartTask AI dashboard interface"
        className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_24px_70px_-24px_rgba(15,23,42,0.35)]"
      >
        <div aria-hidden="true">
          <div className="flex items-center gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E2E8F0]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E2E8F0]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E2E8F0]" />
            </div>
            <div className="mx-auto flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-[9px] font-medium text-[#64748B]">
              <FiSearch className="h-2.5 w-2.5" />
              <span>Workspace preview</span>
            </div>
          </div>

          <div className="grid grid-cols-[72px_minmax(0,1fr)] sm:grid-cols-[124px_minmax(0,1fr)]">
            <aside className="border-r border-[#E2E8F0] bg-white p-2.5 sm:p-3">
              <div className="flex items-center gap-2 px-1 pb-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#2563EB] text-white">
                  <FiCheckCircle className="h-3.5 w-3.5" />
                </span>
                <span className="hidden whitespace-nowrap font-display text-[11px] font-bold text-[#0F172A] sm:inline">
                  SmartTask AI
                </span>
              </div>

              <div className="space-y-1">
                {sidebarItems.map((item) => {
                  const Icon = item.icon

                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[10px] font-medium ${
                        item.active
                          ? 'bg-[#EFF6FF] text-[#2563EB]'
                          : 'text-[#64748B]'
                      }`}
                    >
                      <Icon className="h-3 w-3 shrink-0" />
                      <span className="hidden truncate sm:inline">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </aside>

            <div className="min-w-0 bg-[#F8FAFC] p-2.5 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#2563EB]">
                    Workspace
                  </p>
                  <p className="mt-0.5 truncate font-display text-xs font-bold text-[#0F172A] sm:text-sm">
                    Your focused overview
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#2563EB] px-2 py-1 text-[9px] font-medium text-white">
                  <FiPlus className="h-2.5 w-2.5" />
                  <span className="hidden sm:inline">New task</span>
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
                <MiniMetric label="Total tasks" />
                <MiniMetric label="In progress" />
                <MiniMetric label="Completed" />
              </div>

              <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-white p-2.5 sm:p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold text-[#0F172A]">Recent tasks</p>
                  <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[8px] font-medium uppercase tracking-wide text-[#64748B]">
                    Example
                  </span>
                </div>

                <div className="mt-2 space-y-1.5">
                  <PreviewTask title="Plan the next milestone" priority="high" status="in-progress" />
                  <PreviewTask title="Review weekly priorities" priority="medium" status="pending" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="absolute -bottom-5 -right-2 hidden items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 shadow-lg sm:flex"
        aria-hidden="true"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#16A34A]">
          <FiCheckCircle className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] font-semibold text-[#0F172A]">Priority-first planning</p>
          <p className="text-[10px] text-[#64748B]">Keep the next action visible.</p>
        </div>
      </div>
    </div>
  )
}

export default ProductPreview
