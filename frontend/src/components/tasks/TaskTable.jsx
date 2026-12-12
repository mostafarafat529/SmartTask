import { FiCalendar, FiCheck, FiClock, FiEdit2, FiTrash2 } from 'react-icons/fi'
import {
  formatDueDate,
  formatEstimate,
  getTaskId,
  isTaskOverdue,
} from '../../utils/task'
import PriorityBadge from './PriorityBadge'
import StatusBadge from './StatusBadge'

function TaskTable({ tasks, onEdit, onDelete, onComplete, actionLoadingId = '' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B]">
              <th scope="col" className="w-12 py-3 pl-4 pr-2">
                <span className="sr-only">Complete</span>
              </th>
              <th scope="col" className="px-3 py-3">
                Task
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3">
                Priority
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3">
                Status
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3">
                Due Date
              </th>
              <th scope="col" className="whitespace-nowrap px-3 py-3 text-right">
                Est. Time
              </th>
              <th scope="col" className="whitespace-nowrap py-3 pl-3 pr-4 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-sm">
            {tasks.map((task) => {
              const isCompleted = task.status === 'completed'
              const taskId = getTaskId(task)
              const isBusy = actionLoadingId === taskId

              return (
                <tr
                  key={taskId || task.title}
                  className={`transition-colors hover:bg-[#F8FAFC] ${
                    isCompleted ? 'bg-[#F8FAFC]/50' : ''
                  }`}
                >
                  <td className="py-3.5 pl-4 pr-2 align-top">
                    <button
                      type="button"
                      onClick={() => onComplete?.(task)}
                      disabled={isCompleted || isBusy || !onComplete}
                      aria-label={isCompleted ? 'Task is already completed' : `Mark ${task.title} as completed`}
                      title={isCompleted ? 'Completed' : 'Mark as completed'}
                      className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition-colors disabled:cursor-default ${
                        isCompleted
                          ? 'border-[#16A34A] bg-[#16A34A] text-white'
                          : 'border-[#CBD5E1] bg-white hover:border-[#16A34A] hover:text-[#16A34A]'
                      }`}
                    >
                      {isCompleted && <FiCheck className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </button>
                  </td>
                  <td className="max-w-md px-3 py-3.5 align-top">
                    <p
                      className={`font-medium leading-snug ${
                        isCompleted ? 'text-[#64748B] line-through' : 'text-[#0F172A]'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-[#64748B]">{task.description}</p>
                    )}
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 align-top tabular-nums">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs ${
                        isTaskOverdue(task) ? 'font-medium text-[#EF4444]' : 'text-[#475569]'
                      }`}
                    >
                      <FiCalendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{formatDueDate(task.dueDate)}</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-right align-top tabular-nums">
                    <span className="inline-flex items-center justify-end gap-1 font-mono text-xs text-[#475569]">
                      <FiClock className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                      <span>{formatEstimate(task.estimatedMinutes)}</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right align-top">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit?.(task)}
                        disabled={isBusy || !onEdit}
                        aria-label={`Edit ${task.title}`}
                        title="Edit task"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FiEdit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(task)}
                        disabled={isBusy || !onDelete}
                        aria-label={`Delete ${task.title}`}
                        title="Delete task"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#EF4444] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TaskTable
