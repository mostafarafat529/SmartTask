import { GoogleGenAI } from '@google/genai'

const TASK_PRIORITIES = new Set(['low', 'medium', 'high'])
const MAX_TASKS = 10
const MIN_TASKS = 1
const DEFAULT_STATUS = 'pending'
const MAX_TITLE_LENGTH = 100
const MAX_DESCRIPTION_LENGTH = 500

const SYSTEM_INSTRUCTION = `You are SmartTask AI, an intelligent personal task planning assistant.

Convert the user's natural-language request into useful, realistic, actionable tasks.

Return valid JSON only.

Every task must have:
- title: a clear and actionable string.
- description: a helpful short explanation.
- priority: low, medium, or high.
- estimatedMinutes: a positive integer.
- dueDate: a valid ISO date string or null.

Do not invent personal facts.
Do not invent specific deadlines.
Do not include completed tasks.
Do not return userId.
Do not save tasks.
Generate a reasonable number of useful tasks.
Avoid duplicate tasks.

If the user's message is not a request to plan, organize, or break a goal/study/work/activity into tasks (for example greetings, chit-chat, or unrelated questions), do NOT generate tasks. Return ONLY this JSON:
{"notTaskRequest": true}`

function createHttpError(message, status) {
  return Object.assign(new Error(message), { status })
}

function getConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  const model = process.env.GEMINI_MODEL?.trim()

  if (!apiKey) {
    throw createHttpError('AI service is not configured: missing GEMINI_API_KEY.', 500)
  }

  if (!model) {
    throw createHttpError('AI service is not configured: missing GEMINI_MODEL.', 500)
  }

  return { apiKey, model }
}

function extractText(response) {
  if (typeof response?.text === 'string' && response.text.trim()) {
    return response.text
  }

  // Fallback for SDK responses that expose candidate parts but no text getter.
  const parts = response?.candidates?.[0]?.content?.parts
  if (Array.isArray(parts)) {
    const text = parts
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .join('')
      .trim()
    if (text) return text
  }

  return ''
}

function stripCodeFences(text) {
  const trimmed = text.trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  return fenced ? fenced[1].trim() : trimmed
}

function parseTasksPayload(rawText) {
  const cleaned = stripCodeFences(rawText)

  let parsed
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    throw createHttpError('AI returned an invalid response. Please try again.', 502)
  }

  // The model signals when the prompt is not a task-planning request.
  if (parsed && !Array.isArray(parsed) && parsed.notTaskRequest === true) {
    throw createHttpError(
      'اكتب هدف أو خطة عايز تنظمها لتاسكات (مذاكرة، شغل، تمرين...). مثال: "نظملي خطة مذاكرة لمدة أسبوع لامتحان الشبكات". المساعد الذكي بيحوّل هدفك لتاسكات تراجعها وتختار اللي يناسبك.',
      400,
    )
  }

  const tasks = Array.isArray(parsed) ? parsed : parsed?.tasks

  if (!Array.isArray(tasks)) {
    throw createHttpError('AI returned an invalid response format. Please try again.', 502)
  }

  return tasks
}

function normalizeDueDate(value) {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'string') return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return date.toISOString()
}

function normalizeTask(task) {
  if (!task || typeof task !== 'object' || Array.isArray(task)) return null

  const title = typeof task.title === 'string' ? task.title.trim() : ''
  if (!title) return null

  const description =
    typeof task.description === 'string' ? task.description.trim() : ''

  const priority = typeof task.priority === 'string' ? task.priority.trim().toLowerCase() : ''
  const safePriority = TASK_PRIORITIES.has(priority) ? priority : 'medium'

  const minutes = Number(task.estimatedMinutes)
  const estimatedMinutes =
    Number.isInteger(minutes) && minutes > 0 ? Math.min(minutes, 24 * 60) : 30

  // Never invent deadlines: only keep a dueDate when the model returned a valid date.
  const dueDate = normalizeDueDate(task.dueDate)

  return {
    title: title.slice(0, MAX_TITLE_LENGTH),
    description: description.slice(0, MAX_DESCRIPTION_LENGTH),
    priority: safePriority,
    status: DEFAULT_STATUS,
    estimatedMinutes,
    dueDate,
  }
}

function validateAndNormalizeTasks(rawTasks) {
  const seen = new Set()
  const tasks = []

  for (const rawTask of rawTasks) {
    const task = normalizeTask(rawTask)
    if (!task) continue

    const key = task.title.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)

    tasks.push(task)
    if (tasks.length >= MAX_TASKS) break
  }

  if (tasks.length < MIN_TASKS) {
    throw createHttpError('AI could not generate valid tasks. Please try again.', 502)
  }

  return tasks
}

function mapGeminiError(error) {
  if (error?.status && error.status !== 500) return error

  const status = error?.status || error?.response?.status || error?.cause?.status
  const message = String(error?.message || '')

  if (status === 401 || status === 403) {
    return createHttpError('AI service authentication failed. Please check the server configuration.', 502)
  }

  if (status === 429) {
    return createHttpError('AI service is busy or quota exceeded. Please try again later.', 429)
  }

  if (status === 400 && /model/i.test(message)) {
    return createHttpError('The configured AI model is invalid or unavailable.', 502)
  }

  if (status >= 400 && status < 500) {
    return createHttpError('The AI request could not be processed. Please try again.', 502)
  }

  if (status >= 500) {
    return createHttpError('The AI service is temporarily unavailable. Please try again later.', 503)
  }

  // Network / unknown provider errors (do not leak details).
  return createHttpError('Could not reach the AI service. Please try again later.', 503)
}

export async function generateTasks(prompt) {
  const { apiKey, model } = getConfig()
  const ai = new GoogleGenAI({ apiKey })

  let response
  try {
    // The user prompt is passed as data; systemInstruction enforces the rules.
    response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        // Request JSON when supported by the selected model/SDK.
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    })
  } catch (error) {
    // Never expose provider details or API keys.
    console.error('[ai] Gemini request failed:', error?.status || error?.name || 'error')
    throw mapGeminiError(error)
  }

  const text = extractText(response)
  if (!text) {
    throw createHttpError('AI returned an empty response. Please try again.', 502)
  }

  const rawTasks = parseTasksPayload(text)
  return validateAndNormalizeTasks(rawTasks)
}
