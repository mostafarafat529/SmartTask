# SmartTask AI – Backend Guide

## Stack (from `backend/package.json`)
- Node.js ESM (`"type":"module"`), Express 5.
- MongoDB/Mongoose, Joi validation, JWT (`jsonwebtoken`), bcryptjs, cookie-parser, cors, multer, Cloudinary SDK, `@google/genai`, dotenv.

## Entry point / app setup (`src/server.js`)
- Loads env with `import 'dotenv/config'`.
- Creates Express app.
- Middleware: CORS (`origin: FRONTEND_URL || http://localhost:5173`, `credentials: true`), `cookieParser()`, `express.json()`.
- Mounts API router at `/api`.
- 404 handler returns JSON `{success:false,message:"Route not found: ..."}`.
- Central error handler:
  - logs `error.message`.
  - maps Mongo duplicate key (`11000`) to 409.
  - uses `error.status || 500`; hides 500 message as `Internal Server Error`.
- Starts server after `await connectDB()` on `PORT` (default 5000).

## Config
- `config/db.js` – `connectDB()` reads `MONGODB_URI`; skips missing/placeholder URI; connects via `mongoose.connect`; returns boolean (no fake success).
- `config/cloudinary.js` – configures Cloudinary v2 using env vars (`cloud_name`, `api_key`, `api_secret`, `secure:true`).

## Request lifecycle (actual)
Client request -> `server.js` Express app -> route (`routes/*.js`) -> middleware (`authenticate` / `validate` / `uploadProfilePhoto`) -> controller (`controllers/*.js`) -> service (`services/*.js`) -> model/external API (Mongoose, Gemini, Cloudinary) -> response JSON -> central error handler on thrown/next(error).

## Middleware
- `auth.middleware.js` (`authenticate`): reads `token` cookie, verifies JWT, validates userId ObjectId, loads user (`name email profileImage createdAt updatedAt`), sets `req.user`; returns 401 for missing/invalid/expired/missing-user token.
- `validate.middleware.js` (`validate(schema)`): Joi validates `req.body` with `abortEarly:false`, `allowUnknown:false`; returns 400 with `data.errors`; replaces `req.body` with cleaned value.
- `upload.middleware.js` (`uploadProfilePhoto`): multer memory storage, 5MB limit, mime allowlist jpeg/png/webp, field `profileImage`; maps multer/file errors to 400.

## Routes (actual)
- `routes/index.js`: `/health`, `/auth`, `/tasks`, `/analytics`, `/ai`.
- `auth.routes.js`: POST `/register`, POST `/login`, GET `/me`, PATCH `/profile`, PATCH `/profile/photo`.
- `task.routes.js`: `router.use(authenticate)` then POST `/`, GET `/`, GET `/:id`, PATCH `/:id/complete`, PATCH `/:id`, DELETE `/:id`.
- `analytics.routes.js`: auth + GET `/overview`.
- `ai.routes.js`: auth + POST `/generate-tasks` with validation.

## Controllers
Controllers are thin: extract input (`req.body`, `req.user`, `req.params`, `req.query`/file), call service, send standard JSON response, `next(error)` on failure.
- `auth.controller.js` – register/login/me/updateProfile/updateProfilePhoto.
- `task.controller.js` – CRUD + complete.
- `analytics.controller.js` – overview.
- `ai.controller.js` – generate tasks.

## Services (business logic)
- `auth.service.js` – normalize email, duplicate check, bcrypt hash/compare, JWT generation, safe user mapping, profile update duplicate-email check, profile photo upload/replace and old-image cleanup.
- `task.service.js` – create/list/get/update/delete/complete tasks; ownership enforced by `userId`; ObjectId validation; search regex escaped; list sorted by `createdAt desc`.
- `analytics.service.js` – aggregates tasks by authenticated user; normalizes status/priority buckets to always return all values; computes completion rate; returns recent 5 tasks.
- `ai.service.js` – validates env config, calls Gemini (`@google/genai`), enforces system instruction, parses/validates/normalizes AI JSON, maps provider errors to safe HTTP errors; **no DB writes**.
- `cloudinary.service.js` – checks config, uploads buffer via `upload_stream` to `smarttask/profiles`, deletes old image by publicId, maps errors safely.

## Validation schemas
- `auth.validator.js` – register/login/updateProfile (name/email rules; update requires min 1 field).
- `task.validator.js` – create/update task schemas (title/description/priority/status/dueDate/estimatedMinutes; update requires min 1).
- `ai.validator.js` – `prompt` required, trimmed, 1..1000 chars.

## Error handling / status behavior
- Validation: 400.
- Auth failures: 401.
- Not found resource: task service uses 404 (`Task not found`), invalid ObjectId treated as not found.
- Duplicate email / Mongo 11000: 409.
- AI config missing: 500 from service (surfaced as 500 "Internal Server Error" by central handler) except explicit mapped statuses; Gemini/upstream mapped to 400/429/502/503 depending case.
- Cloudinary config missing: 503; upload/delete mapped to 502/related status.

## Notable backend observations
- No refresh token/logout endpoint.
- No rate limiting.
- No automated tests.
- `connectDB()` failure is logged but server still starts (app may run with DB errors on DB-dependent routes).
- `backend/.env.example` contains real-looking secrets (must be rotated/replaced with placeholders).
