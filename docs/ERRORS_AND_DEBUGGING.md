# SmartTask AI – Errors and Debugging

## How errors flow (actual)
- Backend services/controllers throw errors (often `Object.assign(new Error(message), { status })`) or pass to `next(error)`.
- `backend/src/server.js` central error handler:
  - logs `[error] message`
  - maps Mongo duplicate key `11000` to `409` with field name
  - returns `{ success:false, message, data:{} }` (500 becomes `Internal Server Error`)
- Validation middleware returns `400` with `{success:false,message:"Validation failed",data:{errors:[]}}`.
- Auth middleware returns `401` JSON directly for auth failures; config errors (`JWT_SECRET`) are forwarded as 500.
- Frontend Axios receives non-2xx as rejected promise; `utils/getErrorMessage.js` picks `error.response.data.message` then `error.message` fallback. Pages show toast or ErrorState.

## Error types

| Type | Where | Example in this project |
|---|---|---|
| Frontend validation | React/Zod/RHF | Register/Login/Task/Profile forms show field errors; AI page blocks empty prompt |
| Frontend runtime/network | Browser/Axios | API down/CORS -> Axios error, toast/error state |
| Backend validation | Joi middleware | Missing prompt/title/email format -> 400 |
| Authentication | auth.middleware / auth.service | Missing/expired/invalid token -> 401; bad login -> 401 |
| Authorization/ownership | task.service | Other user's task id -> treated as not found (404) |
| Database | Mongoose/Mongo | duplicate email 409, connection failure, cast issues handled as not found |
| External API | Gemini/Cloudinary | missing key/model, quota, upload failure -> mapped safe 4xx/5xx |
| API route | Express 404 handler | unknown route -> 404 JSON |

## Debugging table

| Error scenario | Where it happens | Possible cause | How to reproduce safely | How to debug | Expected behavior |
|---|---|---|---|---|---|
| Invalid login | `auth.service.login` | wrong email/password | POST `/api/auth/login` with wrong password | check response body, backend console | 401 `Invalid email or password` |
| Duplicate email | `auth.service.register` / Mongo 11000 | email exists | register same email twice | check DB users collection, response | 409 duplicate email message |
| Missing required fields | Joi validators | missing title/email/password/prompt | send `{}` to endpoint | inspect `data.errors` | 400 Validation failed |
| Expired JWT | `auth.middleware` + `jwt.verify` | old token | set short JWT_EXPIRES_IN in local dev or wait expiry | browser cookies, Network 401 | 401 token expired |
| Missing auth cookie | `auth.middleware` | not logged in / cookies blocked | clear cookies, call protected endpoint | Postman cookies / browser devtools | 401 Authentication required |
| Access another user's task | `task.service` query by `_id+userId` | wrong task owner | login as user A, use task id from user B | inspect task owner in DB | 404 Task not found (no leak) |
| Invalid task ID | `task.service` ObjectId check | malformed id | GET `/api/tasks/abc` | backend response | 404 Task not found |
| MongoDB unavailable | `db.js` / queries | bad URI/DB down | stop Mongo / bad URI locally | backend startup logs `[db]` | DB connect fails; DB routes return 500 |
| Gemini API key missing | `ai.service.getConfig` | no `GEMINI_API_KEY` | unset key and call AI endpoint | backend logs/response | 500 config error (safe message) |
| Gemini model missing/invalid | `ai.service` | bad `GEMINI_MODEL` | set invalid model | response | 502 configured model invalid/unavailable |
| Gemini request failure/quota | `ai.service.mapGeminiError` | network/quota/provider issue | simulate with invalid key/quota | backend `[ai] Gemini request failed` log | 429/502/503 safe message |
| Invalid AI response | `ai.service.parseTasksPayload` | model returns non-JSON | hard to force safely; unit-mock needed | inspect service logs/response | 502 invalid response |
| Empty AI prompt | Joi + frontend check | blank prompt | submit empty prompt | UI disabled; API returns 400 | 400 Prompt is required |
| Non-task prompt | `ai.service` notTaskRequest rule | user asks chit-chat | POST prompt "انت عامل ايه" | response body | 400 guidance message |
| Empty task selection | `AIAssistant.jsx` | no selected tasks | click save with none selected | UI button disabled | no request sent |
| Image upload failure | upload/cloudinary services | no file/wrong type/too big/config | upload txt or >5MB | response, backend `[cloudinary]` log | 400/502/503 as mapped |
| Cloudinary 403 | `cloudinary.service` | bad credentials/permissions | wrong Cloudinary env | safe logs (http_code) | 502/4xx mapped error |
| Frontend API connection failure | Axios/browser | backend down/wrong VITE_API_URL | stop backend | browser Network tab | toast/error state |
| CORS error | browser + `server.js` CORS | wrong FRONTEND_URL | run frontend on different origin | browser console/network | browser blocks request; fix env |
| Unexpected server error | central handler | uncaught exception | inspect code path | backend console stack/message | 500 Internal Server Error |

## Safe debugging practice
- Use local/dev DB and test accounts.
- Never paste real secrets/tokens.
- Check: browser DevTools (Network/Console/Application cookies), backend terminal, MongoDB Compass/Atlas data, Postman response.
- For AI issues confirm env vars exist but do not print them.
