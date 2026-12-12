import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FiCheckSquare, FiPlus, FiRefreshCw } from 'react-icons/fi'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import FilterDropdown from '../components/common/FilterDropdown'
import LoadingState from '../components/common/LoadingState'
import SearchBar from '../components/common/SearchBar'
import TaskFormModal from '../components/tasks/TaskFormModal'
import TaskCard from '../components/tasks/TaskCard'
import TaskTable from '../components/tasks/TaskTable'
import * as taskService from '../services/task.service'
import { getErrorMessage } from '../utils/getErrorMessage'
import { getTaskId } from '../utils/task'

function Tasks() {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') || ''
  const statusFilter = searchParams.get('status') || 'all'
  const priorityFilter = searchParams.get('priority') || 'all'

  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const loadTasks = useCallback(
    async (signal) => {
      try {
        const result = await taskService.getTasks(
          { search: searchQuery, status: statusFilter, priority: priorityFilter },
          { signal },
        )

        if (signal?.aborted) return

        setTasks(result)
        setError('')
      } catch (requestError) {
        if (requestError?.code === 'ERR_CANCELED' || signal?.aborted) return

        setError(getErrorMessage(requestError, 'Unable to load tasks.'))
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [searchQuery, statusFilter, priorityFilter],
  )

  useEffect(() => {
    const controller = new AbortController()

    // Tasks update state only after the async response settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks(controller.signal)

    return () => controller.abort()
  }, [loadTasks])

  const updateFilters = (patch) => {
    const next = new URLSearchParams(searchParams)

    Object.entries(patch).forEach(([key, value]) => {
      if (!value || value === 'all') {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    })

    setLoading(true)
    setError('')
    setSearchParams(next, { replace: true })
  }

  const resetFilters = () => {
    setLoading(true)
    setError('')
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const refreshTasks = () => {
    setLoading(true)
    setError('')
    loadTasks()
  }

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== 'all' || priorityFilter !== 'all'

  const openCreateForm = () => {
    setEditingTask(null)
    setFormOpen(true)
  }

  const openEditForm = (task) => {
    setEditingTask(task)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingTask(null)
  }

  const handleSaveTask = async (payload) => {
    const taskId = editingTask ? getTaskId(editingTask) : null

    try {
      if (taskId) {
        await taskService.updateTask(taskId, payload)
        toast.success('Task updated')
      } else {
        await taskService.createTask(payload)
        toast.success('Task created')
      }

      closeForm()
      setLoading(true)
      setError('')
      await loadTasks()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Unable to save task.'))
    }
  }

  const handleCompleteTask = async (task) => {
    const taskId = getTaskId(task)

    if (!taskId) return

    setActionLoadingId(taskId)

    try {
      await taskService.completeTask(taskId)
      toast.success('Task marked as completed')
      await loadTasks()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Unable to complete task.'))
    } finally {
      setActionLoadingId('')
    }
  }

  const handleDeleteTask = async (task) => {
    const taskId = getTaskId(task)

    if (!taskId) return

    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return

    setActionLoadingId(taskId)

    try {
      await taskService.deleteTask(taskId)
      toast.success('Task deleted')
      await loadTasks()
    } catch (requestError) {
      toast.error(getErrorMessage(requestError, 'Unable to delete task.'))
    } finally {
      setActionLoadingId('')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">Task Workspace</h2>
            <p className="mt-0.5 text-xs tabular-nums text-[#64748B]">
              Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={refreshTasks}
              disabled={loading}
              aria-label="Refresh task list"
              title="Refresh tasks"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiRefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <FiPlus className="h-4 w-4" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={searchQuery}
            onChange={(value) => updateFilters({ search: value })}
            placeholder="Search by title or description..."
            className="flex-1"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <FilterDropdown
              label="Filter by status"
              value={statusFilter}
              onChange={(value) => updateFilters({ status: value })}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'in-progress', label: 'In Progress' },
                { value: 'completed', label: 'Completed' },
              ]}
            />
            <FilterDropdown
              label="Filter by priority"
              value={priorityFilter}
              onChange={(value) => updateFilters({ priority: value })}
              options={[
                { value: 'all', label: 'All Priorities' },
                { value: 'high', label: 'High Priority' },
                { value: 'medium', label: 'Medium Priority' },
                { value: 'low', label: 'Low Priority' },
              ]}
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 whitespace-nowrap rounded-lg px-3 text-xs font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white">
          <LoadingState label="Loading tasks..." />
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load tasks"
          description={error}
          onRetry={refreshTasks}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={FiCheckSquare}
          title={hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search query or clearing your status and priority filters.'
              : 'Create your first task to start organizing your workspace.'
          }
          actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Task'}
          onAction={hasActiveFilters ? resetFilters : openCreateForm}
        />
      ) : (
        <>
          <div className="hidden lg:block">
            <TaskTable
              tasks={tasks}
              onEdit={openEditForm}
              onDelete={handleDeleteTask}
              onComplete={handleCompleteTask}
              actionLoadingId={actionLoadingId}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
            {tasks.map((task) => (
              <TaskCard
                key={getTaskId(task) || task.title}
                task={task}
                onEdit={openEditForm}
                onDelete={handleDeleteTask}
                onComplete={handleCompleteTask}
                actionLoading={actionLoadingId === getTaskId(task)}
              />
            ))}
          </div>
        </>
      )}

      <TaskFormModal
        open={formOpen}
        task={editingTask}
        onClose={closeForm}
        onSave={handleSaveTask}
      />
    </div>
  )
}

export default Tasks
