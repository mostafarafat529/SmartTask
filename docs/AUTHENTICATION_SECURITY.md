# SmartTask AI – Authentication & Security

## 1. Authentication flow (actual implementation)

### Register
- Frontend: `Register.jsx` (RHF + Zod) -> `useAuth().register()` -> `services/auth.service.register` -> `POST /api/auth/register`.
- Backend: `validate(registerSchema)` -> `auth.controller.register` -> `auth.service.register`.
- Service checks duplicate email (`User.findOne`), hashes password with `bcrypt.hash(password, 10)`, creates user, returns safe user (no password).
- No token is issued on register (frontend then navigates to login).

### Login
- Frontend: `Login.jsx` -> `useAuth().login()` -> `POST /api/auth/login`.
- Backend validates body, finds user by normalized email, compares password with `bcrypt.compare`, signs JWT (`utils/token.generateToken`), sets HTTP-only cookie `token`, returns safe user.
- Cookie options: `httpOnly: true`, `sameSite: 'lax'`, `secure: NODE_ENV==='production'`, `maxAge` matches JWT expiry.

### Session restore
- `AuthProvider` mounts -> `checkSession()` -> `GET /api/auth/me` with credentials.
- `authenticate` middleware reads `req.cookies.token`, verifies JWT, loads user from DB, sets `req.user`.
- If 401/canceled, frontend sets user null.

### Logout
- Frontend only: `AuthContext.logout()` clears React state. **No backend logout endpoint** and cookie is not explicitly cleared server-side.

## 2. Authorization / ownership
- Task routes all use `router.use(authenticate)`.
- Task service always queries by both `_id` and `userId` (`findOne/updateOne/deleteOne({ _id: taskId, userId })`), preventing access to other users' tasks.
- Invalid ObjectId is treated as not found for task-by-id/update/delete/complete.
- Analytics and AI use `req.user._id`; AI ignores client userId.

## 3. Password & token security
- Passwords hashed with bcrypt (`SALT_ROUNDS=10`).
- JWT payload contains `{ userId }` (`utils/token.js`), expires via `JWT_EXPIRES_IN` (default `7d`).
- `verifyToken`/`generateToken` throw 500 if `JWT_SECRET` missing/placeholder.
- Password is never returned (`toSafeUser`, auth middleware selects safe fields).

## 4. Frontend token handling
- No token stored in localStorage/sessionStorage. Auth relies on HTTP-only cookie.
- Axios uses `withCredentials: true`.

## 5. Validation / hardening present
- Joi validation for register/login/profile/task/AI prompt.
- `allowUnknown: false` (and `unknown(false)` on task update schema) rejects unknown body fields.
- CORS restricted to `FRONTEND_URL` with credentials.
- Central error handler hides internal 500 messages as "Internal Server Error".
- Upload middleware restricts file type (jpeg/png/webp) and size (5MB), memory storage.
- Cloudinary service logs only safe diagnostic fields.
- AI service does not expose Gemini key/details and validates/normalizes model output.

## 6. Security observations / risks (important)
- **Critical:** `backend/.env.example` contains real-looking secrets (Gemini key, Cloudinary cloud/api key/secret). This is a secret-leak risk. Replace with placeholders immediately and rotate leaked credentials.
- No backend logout endpoint / cookie clear; logout is client-state only (cookie remains until expiry).
- No refresh-token mechanism; single JWT cookie.
- No rate limiting / brute-force protection on login or AI endpoint.
- No helmet / explicit security headers middleware.
- Task list query validation for `status/priority/search` is not Joi-validated (service ignores invalid filters for status/priority by query behavior? status/priority are passed through if provided; Mongoose enum may affect results; search is escaped for regex).
- CORS uses a single origin string; credentials enabled (OK if env is correct).
- Profile photo upload trusts MIME type from multer/file filter; no deep image content inspection.
- Error handler logs `error.message` to console (no secrets, but includes messages).
- No automated security tests.

## 7. Auth/authorization matrix (summary)
- Public: `/api/health`, `/api/auth/register`, `/api/auth/login`.
- Authenticated: `/api/auth/me`, `/api/auth/profile`, `/api/auth/profile/photo`, all `/api/tasks*`, `/api/analytics/overview`, `/api/ai/generate-tasks`.
- Ownership enforced: task read/update/delete/complete and analytics are scoped to `req.user._id`.
