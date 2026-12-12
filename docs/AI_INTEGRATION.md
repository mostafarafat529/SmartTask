# SmartTask AI – AI Integration (Gemini)

## Purpose
The AI Assistant helps users turn a natural-language goal into structured task suggestions. It reduces planning effort, but keeps the user in control: suggestions are reviewed and only selected ones are saved.

## What is used (verified)
- Provider/SDK: Google Gemini via `@google/genai` (`backend/package.json`, `backend/src/services/ai.service.js`).
- Backend files:
  - `backend/src/routes/ai.routes.js` (route)
  - `backend/src/controllers/ai.controller.js` (controller)
  - `backend/src/services/ai.service.js` (Gemini call + parsing/validation)
  - `backend/src/validators/ai.validator.js` (prompt validation)
  - `backend/src/routes/index.js` (mounts `/ai`)
- Frontend files:
  - `frontend/src/services/ai.service.js` (API call)
  - `frontend/src/pages/AIAssistant.jsx` (UI/flow)
- Env vars: `GEMINI_API_KEY`, `GEMINI_MODEL` (`backend/.env.example` names; values not documented here).

## Important behavior (verified)
- **Gemini does NOT save tasks to MongoDB.** The AI service only returns suggestions.
- Saving happens only when user clicks save in UI; frontend then calls existing task API `POST /api/tasks` for selected tasks (`AIAssistant.jsx` uses `taskService.createTask`).
- `userId` is never accepted from client for AI generation; route is protected by auth and controller uses only prompt.

## Prompt design / instructions
In `ai.service.js`, `SYSTEM_INSTRUCTION` tells the model to:
- act as SmartTask AI task-planning assistant
- return **valid JSON only**
- produce tasks with: `title`, `description`, `priority` (`low|medium|high`), `estimatedMinutes` (positive int), `dueDate` (valid ISO date string or null)
- not invent personal facts/specific deadlines
- not include completed tasks / not return userId / not save tasks
- generate reasonable number, avoid duplicates
- if message is not a task-planning request, return only: `{"notTaskRequest": true}`

The user prompt is passed as `contents` (user data). System instruction is server-controlled.

## Backend request flow (actual)
1. `POST /api/ai/generate-tasks` (`routes/ai.routes.js`).
2. `authenticate` verifies cookie/JWT and sets `req.user`.
3. `validate(generateTasksSchema)` validates `{ prompt }` (string, trim, required, max 1000).
4. `ai.controller.generateTasks` calls `aiService.generateTasks(req.body.prompt)`.
5. `ai.service.generateTasks`:
   - reads `GEMINI_API_KEY` and `GEMINI_MODEL` from env (`getConfig()`; missing => 500 error)
   - creates `new GoogleGenAI({ apiKey })`
   - calls `ai.models.generateContent({ model, contents: prompt, config: { systemInstruction, responseMimeType: 'application/json', temperature: 0.4 } })`
   - extracts text (`response.text` or candidate parts fallback)
   - strips code fences, `JSON.parse`s
   - if `{notTaskRequest:true}` => returns safe 400 message asking for a planning goal
   - normalizes/validates tasks (safe defaults, allowed priority, positive int minutes capped, dueDate only if valid ISO, status forced to `pending`, dedupe by title, max 10)
   - returns cleaned tasks array
6. Controller returns `200` with `{ success:true, message:"Tasks generated successfully", data:{ tasks } }`.

## Validation / safety controls
- Prompt validation (Joi) before AI call.
- Auth required.
- No DB writes in AI service.
- No `userId` from client.
- Response parsed as JSON; invalid JSON/shape => 502.
- Task fields normalized/validated server-side (never trust model output).
- `dueDate` accepted only when valid date; otherwise null (prevents invented bad dates).
- Max tasks limited to 10.
- Errors mapped to safe messages; provider details/key not exposed. `console.error` logs only status/name.

## Error handling (actual mapping)
- Missing API key/model: 500 config error.
- Gemini 401/403: safe 502 auth/config message.
- 429: 429 quota/busy message.
- 400 invalid model: 502 configured model invalid/unavailable.
- Other 4xx/5xx/network: safe 502/503 messages.
- Invalid/empty AI response: 502.

## Frontend flow (`AIAssistant.jsx`)
1. User types prompt (or clicks example). Enter submits (Shift+Enter newline).
2. `handleGenerate` trims prompt, blocks empty/duplicate submit.
3. Calls `aiService.generateTasks(trimmedPrompt)`.
4. Receives `tasks` array; maps to local items with `localId`; selects all by default.
5. Renders selectable cards (checkbox, priority, description, estimate, due date, status pending).
6. User can select all/clear/toggle.
7. `handleSaveSelected` saves only selected tasks via `Promise.allSettled(selectedTasks.map(task => taskService.createTask(toTaskPayload(task))))`.
8. Removes successfully saved items from suggestions; keeps failed ones for retry; shows toast summary.

## Example
Prompt:
```json
{ "prompt": "Help me organize my study schedule for this week." }
```
Possible generated task item (shape):
```json
{
  "title": "List exam topics",
  "description": "Write down chapters and priorities for this week.",
  "priority": "high",
  "status": "pending",
  "estimatedMinutes": 30,
  "dueDate": null
}
```

## Concepts (simple)
- **API key:** secret credential for Gemini (backend only).
- **Model:** the Gemini model name from env (`GEMINI_MODEL`).
- **SDK:** `@google/genai` library used to call Gemini.
- **Prompt:** user text request.
- **System instruction:** server rules sent every request.
- **Structured output:** model asked to return JSON.
- **Response parsing/validation:** backend parses JSON and validates fields before returning.

## Verification status
- Code inspection: verified.
- Backend module import checks for AI route/service: passed (from audit session).
- Real Gemini generation call: **not executed** (requires valid key/model and running backend). Manual Postman/browser test needed.
