import { FiCalendar, FiCheck, FiClock, FiEdit2, FiTrash2 } from 'react-icons/fi'
import { formatDueDate, formatEstimate, isTaskOverdue } from '../../utils/task'
import PriorityBadge from './PriorityBadge'
import StatusBadge from './StatusBadge'

function TaskCard({ task, compact = false, onEdit, onDelete, onComplete, actionLoading = false }) {
  const isCompleted = task.status === 'completed'
  const overdue = isTaskOverdue(task)

  return (
    <article
      className={`group rounded-xl border border-[#E2E8F0] bg-white p-4 transition-colors hover:border-[#CBD5E1] ${
        isCompleted ? 'bg-[#F8FAFC]/70' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onComplete?.(task)}
          disabled={isCompleted || actionLoading || !onComplete}
          aria-label={isCompleted ? 'Task is already completed' : `Mark ${task.title} as completed`}
          title={isCompleted ? 'Completed' : 'Mark as completed'}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors disabled:cursor-default ${
            isCompleted
              ? 'border-[#16A34A] bg-[#16A34A] text-white'
              : 'border-[#CBD5E1] bg-white hover:border-[#16A34A] hover:text-[#16A34A]'
          }`}
        >
          {isCompleted && <FiCheck className="h-3.5 w-3.5" strokeWidth={2.5} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h4
              className={`font-display text-sm font-semibold leading-snug ${
                isCompleted ? 'text-[#64748B] line-through' : 'text-[#0F172A]'
              }`}
            >
              {task.title}
            </h4>
            <div className="flex shrink-0 items-center gap-1.5">
              <PriorityBadge priority={task.priority} />
              {!compact && <StatusBadge status={task.status} />}
            </div>
          </div>

          {!compact && task.description && (
            <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{task.description}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums text-[#64748B]">
              <span className={`inline-flex items-center gap-1 ${overdue ? 'font-medium text-[#EF4444]' : ''}`}>
                <FiCalendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatDueDate(task.dueDate)}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <FiClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatEstimate(task.estimatedMinutes)}</span>
              </span>
              {compact && (
                <>
                  <span aria-hidden="true">·</span>
                  <StatusBadge status={task.status} />
                </>
              )}
            </div>

            {(onEdit || onDelete) && (
              <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => onEdit?.(task)}
                  disabled={actionLoading || !onEdit}
                  aria-label={`Edit ${task.title}`}
                  title="Edit task"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FiEdit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete?.(task)}
                  disabled={actionLoading || !onDelete}
                  aria-label={`Delete ${task.title}`}
                  title="Delete task"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#EF4444] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FiTrash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export default TaskCard
