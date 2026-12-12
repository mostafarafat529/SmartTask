export const TASK_STATUSES = ['pending', 'in-progress', 'completed']
export const TASK_PRIORITIES = ['low', 'medium', 'high']

export function getTaskId(task) {
  return task?.id || task?._id || ''
}

export function formatDueDate(value) {
  if (!value) return 'No due date'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Invalid date'

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  }).format(date)
}

export function isTaskOverdue(task) {
  if (!task?.dueDate || task?.status === 'completed') return false

  const dueDate = new Date(task.dueDate)

  return !Number.isNaN(dueDate.getTime()) && dueDate.getTime() < Date.now()
}

export function formatEstimate(minutes) {
  if (minutes === undefined || minutes === null || minutes === '') return 'No estimate'

  const total = Number(minutes)

  if (!Number.isFinite(total) || total <= 0) return 'No estimate'

  if (total < 60) return `${total}m`

  const hours = Math.floor(total / 60)
  const remainingMinutes = total % 60

  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`
}

export function formatDuration(minutes) {
  if (minutes === undefined || minutes === null) return '—'

  const total = Number(minutes)

  if (!Number.isFinite(total) || total <= 0) return '0m'

  const hours = Math.floor(total / 60)
  const remainingMinutes = total % 60

  if (!hours) return `${remainingMinutes}m`
  if (!remainingMinutes) return `${hours}h`

  return `${hours}h ${remainingMinutes}m`
}

export function toDateInputValue(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)

  return localDate.toISOString().slice(0, 10)
}

export function toFormValues(task) {
  return {
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'pending',
    dueDate: toDateInputValue(task?.dueDate),
    estimatedMinutes:
      task?.estimatedMinutes === undefined || task?.estimatedMinutes === null
        ? ''
        : String(task.estimatedMinutes),
  }
}

export function toTaskPayload(values) {
  const minutes = String(values.estimatedMinutes ?? '').trim()

  return {
    title: values.title.trim(),
    description: values.description.trim(),
    priority: values.priority,
    status: values.status,
    dueDate: values.dueDate ? new Date(`${values.dueDate}T00:00:00`).toISOString() : null,
    ...(minutes ? { estimatedMinutes: Number(minutes) } : {}),
  }
}
