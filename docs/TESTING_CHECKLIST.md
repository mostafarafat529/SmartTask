# SmartTask AI – Testing Checklist

## A. Safe automated checks already run (verified)
- `backend`: `node --input-type=module -e "import './src/services/ai.service.js'; ..."` for ai service/routes/index -> **passed**.
- `frontend`: `npm run lint` -> **passed**.
- `frontend`: `npm run build` -> **passed** (chunk-size warning only).

## B. Backend startup / health
1. **Start backend**
   - Cmd: `cd backend && npm run dev`
   - Expect: server listening log; DB connected/skipped log.
2. **Health**
   - `GET http://localhost:5000/api/health`
   - Expect 200: `{success:true,message:"SmartTask AI Backend is Running Successfully!",...}`

## C. Postman API tests (use local test data)

### Auth
| Test | Method/URL | Body/Headers | Auth | Expected |
|---|---|---|---|---|
| Register success | POST `/api/auth/register` | JSON name/email/password | No | 201, user returned |
| Register duplicate | same | same email | No | 409 |
| Register invalid | same | missing fields | No | 400 validation errors |
| Login success | POST `/api/auth/login` | email/password | No | 200, `token` cookie set, user returned |
| Login invalid | same | wrong password | No | 401 |
| Me authenticated | GET `/api/auth/me` | - | cookie | 200 user |
| Me unauthenticated | GET `/api/auth/me` | - | none | 401 |
| Update profile | PATCH `/api/auth/profile` | `{name}` or `{email}` | cookie | 200 updated user |
| Update profile duplicate email | PATCH `/api/auth/profile` | existing other email | cookie | 409 |
| Upload photo success | PATCH `/api/auth/profile/photo` | form-data `profileImage` jpg/png/webp <=5MB | cookie | 200 user.profileImage.url |
| Upload invalid type/size | same | txt / >5MB | cookie | 400 |

### Tasks
| Test | Method/URL | Body | Auth | Expected |
|---|---|---|---|---|
| Create task | POST `/api/tasks` | title/description/priority/status/dueDate/estimatedMinutes | cookie | 201 task with userId |
| List tasks | GET `/api/tasks` | - | cookie | 200 tasks array (only own) |
| Filter/search | GET `/api/tasks?status=pending&priority=high&search=study` | - | cookie | filtered results |
| Get task | GET `/api/tasks/:id` | - | cookie | 200 task |
| Get invalid id | GET `/api/tasks/bad-id` | - | cookie | 404 |
| Update task | PATCH `/api/tasks/:id` | partial fields | cookie | 200 updated task |
| Complete task | PATCH `/api/tasks/:id/complete` | - | cookie | 200 status completed |
| Delete task | DELETE `/api/tasks/:id` | - | cookie | 200 deleted task |
| Other user's task | any `/api/tasks/:id` | foreign id | cookie | 404 |

### Analytics
| Test | Method/URL | Auth | Expected |
|---|---|---|---|
| Overview | GET `/api/analytics/overview` | cookie | 200 overview/tasksByStatus/tasksByPriority/recentTasks |
| Unauthorized | same | none | 401 |

### AI
| Test | Method/URL | Body | Auth | Expected |
|---|---|---|---|---|
| Generate success | POST `/api/ai/generate-tasks` | `{ "prompt":"Plan my study week" }` | cookie | 200 tasks array; no DB task created |
| Empty prompt | same | `{ "prompt":"" }` | cookie | 400 |
| Non-task prompt | same | `{ "prompt":"انت عامل ايه" }` | cookie | 400 guidance message |
| Unauthorized | same | valid body | none | 401 |
| Missing Gemini config | same | valid | cookie | 500/502 safe config error (depending env) |

## D. Frontend manual checklist
- Landing loads, CTAs route correctly.
- Register validation + success flow to login.
- Login validation + success to dashboard.
- Protected route redirect when logged out.
- Session persists on refresh (cookie + `/me`).
- Tasks: create/edit/delete/complete, search, status/priority filters, clear filters, URL query updates.
- AI: generate shows suggestions; select/unselect; save selected creates only selected tasks; generated suggestions are not auto-saved.
- After saving AI tasks, Tasks page shows them.
- Analytics page loads stats/charts/recent tasks; handles empty/error.
- Dashboard shows stats/recent tasks.
- Profile update name/email; upload valid photo; reject invalid type/size.
- Logout clears UI session.
- Responsive layout (sidebar/header/cards).

## E. DB verification checks
- After register: user exists, password is hashed.
- After create/save task: task has correct `userId`.
- After AI generate: no new tasks inserted until Save Selected.
- After complete: status `completed`.
- After delete: task removed.
- After profile photo upload: `profileImage.url/publicId` set.

## F. Not run / blocked
- Live Postman E2E against real Mongo/Gemini/Cloudinary: **not run** (needs env/services).
- Browser manual E2E: **not run**.
- Automated tests: none exist.
