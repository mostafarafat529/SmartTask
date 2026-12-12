import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FiX } from 'react-icons/fi'
import { TASK_PRIORITIES, TASK_STATUSES, toFormValues, toTaskPayload } from '../../utils/task'

const taskSchema = z
  .object({
    title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(100, 'Title must be 100 characters or fewer.'),
    description: z.string().max(500, 'Description must be 500 characters or fewer.'),
    priority: z.enum(TASK_PRIORITIES),
    status: z.enum(TASK_STATUSES),
    dueDate: z.string(),
    estimatedMinutes: z.string(),
  })
  .superRefine((values, context) => {
    if (values.dueDate && Number.isNaN(new Date(values.dueDate).getTime())) {
      context.addIssue({
        code: 'custom',
        path: ['dueDate'],
        message: 'Enter a valid date.',
      })
    }

    const minutes = values.estimatedMinutes.trim()

    if (
      minutes &&
      (!Number.isInteger(Number(minutes)) || Number(minutes) < 1 || Number(minutes) > 10080)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['estimatedMinutes'],
        message: 'Use a whole number between 1 and 10080.',
      })
    }
  })

const fieldClass =
  'mt-1.5 h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15'

function FieldError({ message }) {
  if (!message) return null

  return <p className="mt-1 text-xs text-[#EF4444]">{message}</p>
}

function TaskFormModal({ open, task, onClose, onSave }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: toFormValues(task),
  })

  useEffect(() => {
    if (open) {
      reset(toFormValues(task))
    }
  }, [open, task, reset])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-lg"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] p-5 sm:p-6">
          <div>
            <h2 id="task-form-title" className="font-display text-lg font-semibold text-[#0F172A]">
              {task ? 'Edit Task' : 'Add New Task'}
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              {task ? 'Update the task details below.' : 'Create a task in your workspace.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(async (values) => {
            await onSave(toTaskPayload(values))
          })}
          className="space-y-4 p-5 sm:p-6"
        >
          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-[#0F172A]">
              Title
            </label>
            <input
              id="task-title"
              type="text"
              placeholder="e.g. Prepare sprint review"
              className={fieldClass}
              {...register('title')}
            />
            <FieldError message={errors.title?.message} />
          </div>

          <div>
            <label htmlFor="task-description" className="block text-sm font-medium text-[#0F172A]">
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              placeholder="Add any helpful context..."
              className="mt-1.5 w-full resize-none rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              {...register('description')}
            />
            <FieldError message={errors.description?.message} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-priority" className="block text-sm font-medium text-[#0F172A]">
                Priority
              </label>
              <select id="task-priority" className={fieldClass} {...register('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <FieldError message={errors.priority?.message} />
            </div>

            <div>
              <label htmlFor="task-status" className="block text-sm font-medium text-[#0F172A]">
                Status
              </label>
              <select id="task-status" className={fieldClass} {...register('status')}>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <FieldError message={errors.status?.message} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-due-date" className="block text-sm font-medium text-[#0F172A]">
                Due Date
              </label>
              <input id="task-due-date" type="date" className={fieldClass} {...register('dueDate')} />
              <FieldError message={errors.dueDate?.message} />
            </div>

            <div>
              <label htmlFor="task-estimate" className="block text-sm font-medium text-[#0F172A]">
                Estimated Minutes
              </label>
              <input
                id="task-estimate"
                type="number"
                min="1"
                max="10080"
                placeholder="e.g. 45"
                className={fieldClass}
                {...register('estimatedMinutes')}
              />
              <FieldError message={errors.estimatedMinutes?.message} />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
            >
              {isSubmitting ? 'Saving...' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskFormModal
