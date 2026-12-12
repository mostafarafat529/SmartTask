import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { FiArrowRight, FiCheckSquare, FiCpu, FiSend, FiSquare } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import * as aiService from '../services/ai.service'
import * as taskService from '../services/task.service'
import { getErrorMessage } from '../utils/getErrorMessage'
import { formatDueDate, formatEstimate } from '../utils/task'
import { getFirstName } from '../utils/user'

const examplePrompts = [
  'Help me organize my study schedule for this week.',
  'Create a weekly workout plan.',
  'Help me manage my daily work tasks.',
  'Prepare a task list for my next exam.',
]

const priorityStyles = {
  high: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  medium: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  low: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
}

function toAiTaskId(task, index) {
  const base = (task?.title || 'task')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)
  return `ai-${index}-${base || 'item'}`
}

function toTaskPayload(task) {
  const payload = {
    title: String(task?.title || '').trim(),
    description: String(task?.description || '').trim(),
    priority: task?.priority || 'medium',
    status: 'pending',
  }

  const minutes = Number(task?.estimatedMinutes)
  if (Number.isInteger(minutes) && minutes > 0) {
    payload.estimatedMinutes = minutes
  }

  if (task?.dueDate) {
    const date = new Date(task.dueDate)
    if (!Number.isNaN(date.getTime())) {
      payload.dueDate = date.toISOString()
    }
  }

  return payload
}

function AIAssistant() {
  const { user } = useAuth()
  const [prompt, setPrompt] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [generationError, setGenerationError] = useState('')

  const selectedTasks = useMemo(
    () => suggestions.filter((task) => selectedIds.has(task.localId)),
    [suggestions, selectedIds],
  )
  const selectedCount = selectedTasks.length

  const handlePromptKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  const handleGenerate = async (event) => {
    event.preventDefault()
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt || generating || saving) return

    setGenerating(true)
    setGenerationError('')

    try {
      const tasks = await aiService.generateTasks(trimmedPrompt)
      const normalized = (Array.isArray(tasks) ? tasks : []).map((task, index) => ({
        ...task,
        localId: toAiTaskId(task, index),
      }))

      setSuggestions(normalized)
      // Select all by default; the user can deselect what they don't want.
      setSelectedIds(new Set(normalized.map((task) => task.localId)))

      if (normalized.length === 0) {
        toast.error('No tasks were generated. Try a more specific prompt.')
      } else {
        toast.success(`Generated ${normalized.length} task suggestion${normalized.length === 1 ? '' : 's'}.`)
      }
    } catch (error) {
      const message = getErrorMessage(error, 'Unable to generate tasks. Please try again.')
      setGenerationError(message)
      toast.error(message)
    } finally {
      setGenerating(false)
    }
  }

  const toggleTask = (localId) => {
    if (saving) return
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(localId)) next.delete(localId)
      else next.add(localId)
      return next
    })
  }

  const selectAll = () => setSelectedIds(new Set(suggestions.map((task) => task.localId)))
  const clearSelection = () => setSelectedIds(new Set())

  const handleSaveSelected = async () => {
    if (saving || generating || selectedTasks.length === 0) return

    setSaving(true)
    try {
      // Save only the user-selected suggestions through the existing Tasks API.
      // The backend assigns ownership from the authenticated user (never from the client).
      const results = await Promise.allSettled(
        selectedTasks.map((task) => taskService.createTask(toTaskPayload(task))),
      )

      const savedIds = []
      let failed = 0
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          savedIds.push(selectedTasks[index].localId)
        } else {
          failed += 1
        }
      })

      if (savedIds.length > 0) {
        const savedSet = new Set(savedIds)
        setSuggestions((current) => current.filter((task) => !savedSet.has(task.localId)))
        setSelectedIds((current) => {
          const next = new Set(current)
          savedIds.forEach((id) => next.delete(id))
          return next
        })
      }

      if (savedIds.length > 0 && failed === 0) {
        toast.success(`${savedIds.length} task${savedIds.length === 1 ? '' : 's'} saved to your tasks.`)
      } else if (savedIds.length > 0 && failed > 0) {
        toast.error(`${savedIds.length} saved, but ${failed} failed. You can retry the remaining ones.`)
      } else {
        toast.error('Could not save the selected tasks. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <FiCpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
                  AI Task Assistant
                </h2>
                <span className="inline-flex items-center rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#1D4ED8]">
                  Powered by Gemini
                </span>
              </div>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[#64748B]">
                Describe a goal, schedule, or upcoming deliverable. SmartTask AI suggests
                structured tasks for you to review and select before saving.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="min-h-[380px] max-h-[640px] space-y-6 overflow-y-auto p-4 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]">
              <FiCpu className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-[#E2E8F0] bg-white p-4 sm:p-5">
              <p className="text-sm font-medium text-[#0F172A]">
                Hello {getFirstName(user)}, what would you like to organize today?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                Share an objective in natural language. I will break it down into prioritized
                tasks with time estimates. Nothing is saved until you select and confirm.
              </p>

              <div className="mt-4">
                <p className="text-xs font-semibold text-[#475569]">Try an example prompt:</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {examplePrompts.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => setPrompt(example)}
                      disabled={generating || saving}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-left text-xs font-medium text-[#0F172A] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span>{example}</span>
                      <FiArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-[#64748B]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {generating && (
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-sm text-[#1D4ED8]">
              Generating task suggestions...
            </div>
          )}

          {generationError && !generating && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              {generationError}
            </div>
          )}

          {suggestions.length > 0 && !generating && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0F172A]">
                    Suggested tasks
                  </h3>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Review the suggestions, select what you want, then save.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569]">
                    {selectedCount} selected
                  </span>
                  <button
                    type="button"
                    onClick={selectAll}
                    disabled={saving || suggestions.length === 0}
                    className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={saving || selectedCount === 0}
                    className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {suggestions.map((task) => {
                  const selected = selectedIds.has(task.localId)
                  const priority = task.priority || 'medium'
                  return (
                    <label
                      key={task.localId}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                        selected
                          ? 'border-[#93C5FD] bg-[#EFF6FF]/60'
                          : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                      } ${saving ? 'cursor-not-allowed opacity-80' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleTask(task.localId)}
                        disabled={saving}
                        className="sr-only"
                        aria-label={`Select task ${task.title}`}
                      />
                      <span className="mt-0.5 text-[#2563EB]" aria-hidden="true">
                        {selected ? <FiCheckSquare className="h-5 w-5" /> : <FiSquare className="h-5 w-5 text-[#94A3B8]" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[#0F172A]">{task.title}</p>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${priorityStyles[priority] || priorityStyles.medium}`}
                          >
                            {priority}
                          </span>
                        </div>
                        {task.description && (
                          <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                            {task.description}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                          <span>Estimate: <span className="font-medium text-[#475569]">{formatEstimate(task.estimatedMinutes)}</span></span>
                          <span>Due: <span className="font-medium text-[#475569]">{formatDueDate(task.dueDate)}</span></span>
                          <span>Status: <span className="font-medium text-[#475569]">Pending</span></span>
                        </div>
                      </div>
                    </label>
                  )
                })}
              </div>

              <div className="flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#64748B]">
                  Only selected tasks will be saved to your Tasks list.
                </p>
                <button
                  type="button"
                  onClick={handleSaveSelected}
                  disabled={saving || selectedCount === 0}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
                >
                  {saving ? 'Saving...' : `Save Selected Tasks (${selectedCount})`}
                </button>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleGenerate} className="border-t border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3">
            <label htmlFor="ai-prompt-input" className="sr-only">
              Describe your goals, plans, or upcoming activities
            </label>
            <textarea
              id="ai-prompt-input"
              rows={3}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handlePromptKeyDown}
              placeholder="Describe your goals, plans, or upcoming activities..."
              disabled={generating || saving}
              className="w-full resize-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 disabled:cursor-not-allowed disabled:opacity-70"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#64748B]">
                Press Enter to send or Shift+Enter for a new line.
              </p>
              <button
                type="submit"
                disabled={!prompt.trim() || generating || saving}
                className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
              >
                <FiSend className="h-4 w-4" aria-hidden="true" />
                <span>{generating ? 'Generating...' : 'Generate Tasks'}</span>
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AIAssistant
