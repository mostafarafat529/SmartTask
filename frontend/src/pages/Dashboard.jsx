import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiCpu,
  FiList,
  FiPlus,
  FiTrendingUp,
} from 'react-icons/fi'
import PriorityDistributionChart from '../components/charts/PriorityDistributionChart'
import WeeklyActivityChart from '../components/charts/WeeklyActivityChart'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import LoadingState from '../components/common/LoadingState'
import StatCard from '../components/common/StatCard'
import TaskCard from '../components/tasks/TaskCard'
import { useAuth } from '../context/AuthContext'
import { useAnalyticsOverview } from '../hooks/useAnalyticsOverview'
import * as taskService from '../services/task.service'
import { getErrorMessage } from '../utils/getErrorMessage'
import { getTaskId } from '../utils/task'
import { getFirstName } from '../utils/user'

function formatMetric(value, suffix = '') {
  return value === undefined || value === null ? '�??' : `${value}${suffix}`
}

function getDateKey(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function buildWeeklyActivity(tasks = []) {
  const days = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const key = getDateKey(date)
    days.push({
      key,
      day: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date),
      planned: 0,
      completed: 0,
    })
  }

  const byKey = new Map(days.map((d) => [d.key, d]))

  tasks.forEach((task) => {
    const createdKey = getDateKey(task.createdAt)
    const createdDay = byKey.get(createdKey)
    if (createdDay) createdDay.planned += 1

    if (task.status === 'completed') {
      // No completedAt field exists; updatedAt is the best available proxy.
      const completedKey = getDateKey(task.updatedAt || task.createdAt)
      const completedDay = byKey.get(completedKey)
      if (completedDay) completedDay.completed += 1
    }
  })

  return days.map(({ day, planned, completed }) => ({ day, planned, completed }))
}

function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { overview, loading: analyticsLoading, error: analyticsError } = useAnalyticsOverview()
  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(true)
  const [tasksError, setTasksError] = useState('')

  const loadTasks = useCallback(async (signal) => {
    try {
      const result = await taskService.getTasks({}, { signal })

      if (signal?.aborted) return

      setTasks(Array.isArray(result) ? result : [])
      setTasksError('')
    } catch (requestError) {
      if (requestError?.code === 'ERR_CANCELED' || signal?.aborted) return

      setTasksError(getErrorMessage(requestError, 'Unable to load tasks.'))
    } finally {
      if (!signal?.aborted) setTasksLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    // Tasks update state only after the async response settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks(controller.signal)

    return () => controller.abort()
  }, [loadTasks])

  const refreshTasks = () => {
    setTasksLoading(true)
    setTasksError('')
    loadTasks()
  }

  const recentTasks = useMemo(() => tasks.slice(0, 5), [tasks])
  const weeklyActivity = useMemo(() => buildWeeklyActivity(tasks), [tasks])

  const summary = overview?.summary || {}
  const hasAnalytics = Boolean(overview)

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
              Workspace overview
            </p>
            <h2 className="mt-2 font-display text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              Welcome back, {getFirstName(user)}!
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#64748B]">
              <span className="font-medium text-[#0F172A]">
                SmartTask AI Frontend is Running Successfully!
              </span>{' '}
              React application is configured and ready for development. Focus on high-priority
              milestones first or let SmartTask AI organize your next goal.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              to="/tasks"
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
            >
              <FiPlus className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <span>Add New Task</span>
            </Link>
            <Link
              to="/ai-assistant"
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <FiCpu className="h-4 w-4" aria-hidden="true" />
              <span>Generate Tasks with AI</span>
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-label="Task statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total Tasks"
          value={formatMetric(summary.totalTasks)}
          subtitle={hasAnalytics ? 'From analytics overview' : 'Awaiting analytics data'}
          icon={FiList}
          tone="blue"
        />
        <StatCard
          label="Completed Tasks"
          value={formatMetric(summary.completedTasks)}
          subtitle={hasAnalytics ? 'Marked complete' : 'Awaiting analytics data'}
          icon={FiCheckCircle}
          tone="success"
        />
        <StatCard
          label="Pending Tasks"
          value={formatMetric(summary.pendingTasks)}
          subtitle={hasAnalytics ? 'Still open' : 'Awaiting analytics data'}
          icon={FiClock}
          tone="warning"
        />
        <StatCard
          label="Completion Rate"
          value={formatMetric(summary.completionRate, '%')}
          subtitle={hasAnalytics ? 'Overall task execution ratio' : 'Awaiting analytics data'}
          icon={FiTrendingUp}
          tone="blue"
        />
      </section>

      {analyticsError && !analyticsLoading && (
        <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs leading-relaxed text-[#92400E]">
          {analyticsError} Connect the analytics endpoint to populate the summary and charts.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0F172A]">
                Recent Tasks
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Latest tasks from your workspace
              </p>
            </div>
            <Link
              to="/tasks"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              <span>View all</span>
              <FiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4">
            {tasksLoading ? (
              <LoadingState label="Loading recent tasks..." />
            ) : tasksError ? (
              <ErrorState
                title="Unable to load recent tasks"
                description={tasksError}
                onRetry={refreshTasks}
              />
            ) : recentTasks.length === 0 ? (
              <EmptyState
                icon={FiList}
                title="No tasks yet"
                description="Create your first task to see it appear here."
                actionLabel="Add Task"
                onAction={() => navigate('/tasks')}
              />
            ) : (
              <div className="space-y-3">
                {recentTasks.map((task) => (
                  <TaskCard key={getTaskId(task) || task.title} task={task} compact />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-6 xl:col-span-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F172A]">
                  Weekly Productivity
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Tasks created and completed over the last 7 days
                </p>
              </div>
              <Link
                to="/analytics"
                className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                Full analytics
              </Link>
            </div>

            <div className="mt-5">
              <WeeklyActivityChart
                data={weeklyActivity}
                loading={tasksLoading}
                height={176}
              />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-[#94A3B8]">
              “Completed” uses the latest task update date (no completedAt field yet).
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              Task Distribution by Priority
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {summary.totalTasks === undefined || summary.totalTasks === null
                ? 'Awaiting priority data'
                : `Breakdown across ${summary.totalTasks} tasks`}
            </p>

            <div className="mt-4">
              <PriorityDistributionChart
                data={overview?.priorityDistribution || []}
                loading={analyticsLoading}
                height={176}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
