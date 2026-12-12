# SmartTask AI – API Documentation

Base URL (frontend default): `http://localhost:5000/api` (`frontend/src/services/api.js`).
Backend mounts routes under `/api` (`backend/src/server.js`, `backend/src/routes/index.js`).

## Auth / conventions
- Auth uses an HTTP-only cookie named `token` (set on login). Frontend sends cookies via Axios `withCredentials: true`.
- Protected endpoints use `authenticate` middleware (`backend/src/middleware/auth.middleware.js`).
- Validation uses Joi via `validate(schema)` (`backend/src/middleware/validate.middleware.js`).
- Success response shape is generally: `{ "success": true, "message": "...", "data": { ... } }`.
- Error shape: `{ "success": false, "message": "...", "data": {} }` (validation uses `data.errors[]`).

## Endpoint table (actual endpoints)

| Method | Endpoint | Purpose | Auth | Controller | Service | DB/External effect |
|---|---|---|---|---|---|---|
| GET | `/api/health` | Health check | No | inline in `routes/index.js` | none | none |
| POST | `/api/auth/register` | Register user | No | `auth.controller.register` | `auth.service.register` | Reads/writes `User` |
| POST | `/api/auth/login` | Login, set cookie | No | `auth.controller.login` | `auth.service.login` | Reads `User`, sets cookie |
| GET | `/api/auth/me` | Get current user | Yes | `auth.controller.me` | (user loaded by middleware) | Reads `User` |
| PATCH | `/api/auth/profile` | Update name/email | Yes | `auth.controller.updateProfile` | `auth.service.updateProfile` | Reads/writes `User` |
| PATCH | `/api/auth/profile/photo` | Upload/replace profile photo | Yes | `auth.controller.updateProfilePhoto` | `auth.service.updateProfilePhoto` + `cloudinary.service` | Reads/writes `User`, Cloudinary upload/delete |
| POST | `/api/tasks` | Create task | Yes | `task.controller.createTask` | `task.service.createTask` | Writes `Task` |
| GET | `/api/tasks` | List tasks (filters) | Yes | `task.controller.getTasks` | `task.service.getTasks` | Reads `Task` |
| GET | `/api/tasks/:id` | Get one task | Yes | `task.controller.getTask` | `task.service.getTaskById` | Reads `Task` |
| PATCH | `/api/tasks/:id` | Update task | Yes | `task.controller.updateTask` | `task.service.updateTask` | Writes `Task` |
| PATCH | `/api/tasks/:id/complete` | Mark completed | Yes | `task.controller.completeTask` | `task.service.completeTask` | Writes `Task` |
| DELETE | `/api/tasks/:id` | Delete task | Yes | `task.controller.deleteTask` | `task.service.deleteTask` | Deletes `Task` |
| GET | `/api/analytics/overview` | Analytics summary | Yes | `analytics.controller.getAnalyticsOverview` | `analytics.service.getOverview` | Reads/aggregates `Task` |
| POST | `/api/ai/generate-tasks` | Generate AI task suggestions | Yes | `ai.controller.generateTasks` | `ai.service.generateTasks` | Calls Gemini; **no DB write** |

## Key request/response examples (based on code)

### POST `/api/auth/register`
Request:
```json
{ "name": "Ahmed Ali", "email": "ahmed@example.com", "password": "Password123" }
```
Success (201):
```json
{ "success": true, "message": "User registered successfully", "data": { "user": { "id": "...", "name": "Ahmed Ali", "email": "ahmed@example.com", "profileImage": {"url":"","publicId":""}, "createdAt":"...", "updatedAt":"..." } } }
```
Errors: 400 validation, 409 duplicate email.

### POST `/api/auth/login`
Request: `{ "email": "ahmed@example.com", "password": "Password123" }`
Success (200): sets HTTP-only `token` cookie and returns `{ success, message: "Login successful", data: { user } }`.
Errors: 400 validation, 401 invalid credentials.

### GET `/api/auth/me`
Auth: cookie required. Success (200): `{ success, message: "User fetched successfully", data: { user } }`.

### PATCH `/api/auth/profile`
Body (min 1 field): `{ "name": "New Name", "email": "new@example.com" }`
Success: updated user. Errors: 400 validation, 401 auth, 404 user not found, 409 duplicate email.

### PATCH `/api/auth/profile/photo`
Multipart form-data field: `profileImage` (jpeg/png/webp, max 5MB). Auth required.
Success: `{ success, message: "Profile photo updated successfully", data: { user } }`.
Errors: 400 missing/invalid file/type/size, 401 auth, 502/503/4xx mapped Cloudinary/config errors.

### POST `/api/tasks`
Body (example):
```json
{ "title":"Study React", "description":"Hooks", "priority":"high", "status":"pending", "dueDate":"2026-05-20T00:00:00.000Z", "estimatedMinutes":60 }
```
Notes: `userId` is taken from `req.user._id` (ignored if client sent). Success 201 returns `{data:{task}}`.

### GET `/api/tasks?status=pending&priority=high&search=react`
Returns only authenticated user's tasks. `search` matches title/description (case-insensitive regex, escaped). Success: `{data:{tasks:[]}}`.

### PATCH `/api/tasks/:id`
Body: any subset of title/description/priority/status/dueDate/estimatedMinutes (min 1). Ownership enforced by `{_id, userId}` query. Invalid id/not owned -> 404 "Task not found".

### PATCH `/api/tasks/:id/complete`
No body. Sets `status` to `completed`.

### DELETE `/api/tasks/:id`
Deletes owned task. Returns deleted task.

### GET `/api/analytics/overview`
Success example shape:
```json
{ "success": true, "message": "Analytics retrieved successfully", "data": { "overview": {"totalTasks":0,"completedTasks":0,"pendingTasks":0,"inProgressTasks":0,"completionRate":0}, "tasksByStatus": [{"status":"pending","count":0},...], "tasksByPriority": [{"priority":"low","count":0},...], "recentTasks": [] } }
```

### POST `/api/ai/generate-tasks`
Request: `{ "prompt": "Help me plan my week" }`
Success (200): `{ success, message: "Tasks generated successfully", data: { tasks: [ {title,description,priority,status:"pending",estimatedMinutes,dueDate} ] } }`
Behavior: **suggestions only; no DB write**. 
Errors: 400 validation / not-task request (custom 400 message), 401 auth, 429/502/503 mapped AI/config errors.

## Error cases (common)
- 400: Joi validation failure (`Validation failed`, `data.errors`), invalid upload, bad prompt category.
- 401: missing/invalid/expired token or user no longer exists.
- 404: route not found / task not found (or invalid task id treated as not found).
- 409: duplicate email / Mongo duplicate key.
- 500: unconfigured JWT secret or internal errors.
- 502/503: Gemini/Cloudinary/config/upstream failures (mapped in services).
