import {
  FiBarChart2,
  FiCheckCircle,
  FiClock,
  FiList,
  FiRefreshCw,
  FiTrendingUp,
} from 'react-icons/fi'
import PriorityBarChart from '../components/charts/PriorityBarChart'
import StatusDistributionChart from '../components/charts/StatusDistributionChart'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import LoadingState from '../components/common/LoadingState'
import StatCard from '../components/common/StatCard'
import PriorityBadge from '../components/tasks/PriorityBadge'
import StatusBadge from '../components/tasks/StatusBadge'
import { useAnalyticsOverview } from '../hooks/useAnalyticsOverview'

function formatMetric(value, suffix = '') {
  if (value === undefined || value === null || value === '') return '—'
  return `${value}${suffix}`
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function clampPercent(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.min(100, Math.max(0, number))
}

function Analytics() {
  const { overview, loading, error, reload } = useAnalyticsOverview()

  // Backend analytics contract (source of truth): data.overview, data.tasksByStatus,
  // data.tasksByPriority, data.recentTasks.
  const stats = overview?.overview || {}
  const tasksByStatus = Array.isArray(overview?.tasksByStatus) ? overview.tasksByStatus : []
  const tasksByPriority = Array.isArray(overview?.tasksByPriority) ? overview.tasksByPriority : []
  const recentTasks = Array.isArray(overview?.recentTasks) ? overview.recentTasks : []

  const hasOverview = Boolean(overview?.overview)
  const completionRate = clampPercent(stats.completionRate)
  const totalTasks = Number(stats.totalTasks) || 0
  const completedTasks = Number(stats.completedTasks) || 0

  const showInitialLoading = loading && !overview
  const showErrorState = error && !overview

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
              Performance insights
            </p>
            <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Analytics
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#64748B]">
              Track your task progress, completion rate, and workload distribution using real
              data from your account.
            </p>
          </div>

          <button
            type="button"
            onClick={reload}
            disabled={loading}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiRefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </section>

      {error && overview && (
        <div className="flex flex-col gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E] sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={reload}
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#FDE68A] bg-white px-3 text-xs font-medium text-[#92400E] hover:bg-[#FFFBEB]"
          >
            <FiRefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {showErrorState ? (
        <ErrorState
          title="Unable to load analytics"
          description={error}
          onRetry={reload}
        />
      ) : (
        <>
          <section
            aria-label="Analytics overview statistics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              label="Total Tasks"
              value={showInitialLoading ? '—' : formatMetric(stats.totalTasks)}
              subtitle={hasOverview ? 'All tasks in your workspace' : 'Awaiting analytics data'}
              icon={FiList}
              tone="blue"
            />
            <StatCard
              label="Completed Tasks"
              value={showInitialLoading ? '—' : formatMetric(stats.completedTasks)}
              subtitle={hasOverview ? 'Tasks marked as completed' : 'Awaiting analytics data'}
              icon={FiCheckCircle}
              tone="success"
            />
            <StatCard
              label="Pending Tasks"
              value={showInitialLoading ? '—' : formatMetric(stats.pendingTasks)}
              subtitle={hasOverview ? 'Tasks waiting to start' : 'Awaiting analytics data'}
              icon={FiClock}
              tone="warning"
            />
            <StatCard
              label="In Progress Tasks"
              value={showInitialLoading ? '—' : formatMetric(stats.inProgressTasks)}
              subtitle={hasOverview ? 'Tasks currently in progress' : 'Awaiting analytics data'}
              icon={FiTrendingUp}
              tone="blue"
            />
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Completion Rate
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Completed tasks versus total tasks
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-display text-2xl font-bold tabular-nums text-[#0F172A]">
                  {showInitialLoading ? '—' : formatMetric(stats.completionRate, '%')}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {hasOverview ? `${completedTasks} of ${totalTasks} tasks completed` : 'No data yet'}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <div
                className="h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
                role="progressbar"
                aria-label="Task completion rate"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(completionRate)}
              >
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-[width] duration-300"
                  style={{ width: `${showInitialLoading ? 0 : completionRate}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[#64748B]">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-5">
              <h3 className="font-display text-base font-semibold text-[#0F172A]">
                Tasks by Status
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Distribution of tasks by current status
              </p>
              <div className="mt-5">
                <StatusDistributionChart data={tasksByStatus} loading={showInitialLoading} height={190} />
              </div>
            </section>

            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:col-span-7">
              <h3 className="font-display text-base font-semibold text-[#0F172A]">
                Tasks by Priority
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Workload breakdown by priority level
              </p>
              <div className="mt-5">
                <PriorityBarChart data={tasksByPriority} loading={showInitialLoading} height={240} />
              </div>
            </section>
          </div>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              Productivity Over Time
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Daily completed-task trend
            </p>

            <div className="mt-5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <FiBarChart2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">
                    Productivity trend is not available yet
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                    The backend does not currently provide a reliable completion-date series.
                    Accurate productivity-over-time tracking requires a <code className="rounded bg-white px-1 py-0.5 text-xs text-[#0F172A]">completedAt</code> field
                    that is set when a task is completed.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F172A]">Recent Tasks</h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Latest tasks updated in your workspace
                </p>
              </div>
            </div>

            <div className="mt-5">
              {showInitialLoading ? (
                <LoadingState label="Loading recent tasks..." />
              ) : recentTasks.length === 0 ? (
                <EmptyState
                  icon={FiList}
                  title="No recent tasks"
                  description="Tasks you create or update will appear here."
                />
              ) : (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
                          <th scope="col" className="px-3 py-3">Task</th>
                          <th scope="col" className="px-3 py-3">Status</th>
                          <th scope="col" className="px-3 py-3">Priority</th>
                          <th scope="col" className="px-3 py-3">Updated</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentTasks.map((task) => (
                          <tr
                            key={task._id || task.id || `${task.title}-${task.updatedAt || task.createdAt || ''}`}
                            className="border-b border-[#E2E8F0] last:border-b-0"
                          >
                            <td className="px-3 py-3 text-sm font-medium text-[#0F172A]">
                              {task.title || 'Untitled task'}
                            </td>
                            <td className="px-3 py-3">
                              <StatusBadge status={task.status} />
                            </td>
                            <td className="px-3 py-3">
                              <PriorityBadge priority={task.priority} />
                            </td>
                            <td className="px-3 py-3 text-sm text-[#64748B]">
                              {formatDate(task.updatedAt || task.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-3 md:hidden">
                    {recentTasks.map((task) => (
                      <div
                        key={task._id || task.id || `${task.title}-${task.updatedAt || task.createdAt || ''}`}
                        className="rounded-lg border border-[#E2E8F0] bg-white p-4"
                      >
                        <p className="text-sm font-medium text-[#0F172A]">
                          {task.title || 'Untitled task'}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <StatusBadge status={task.status} />
                          <PriorityBadge priority={task.priority} />
                        </div>
                        <p className="mt-3 text-xs text-[#64748B]">
                          Updated {formatDate(task.updatedAt || task.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default Analytics
