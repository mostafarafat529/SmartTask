# SmartTask AI – Project Structure

## Root (`D:\Full Stack\SmartTask\SmartTask-AI`)
- `backend/` – Express/MongoDB API.
- `frontend/` – React/Vite SPA.
- No root `package.json` / README found (frontend has default Vite README; backend has no README).

## Backend (`backend/`)
- `package.json` – scripts/deps (`dev`=nodemon, `start`=node). Key deps: express, mongoose, joi, jsonwebtoken, bcryptjs, cookie-parser, cors, multer, cloudinary, @google/genai, dotenv.
- `.env.example` – env var names/template. **Security issue:** currently contains real-looking secret values; should be placeholders only.
- `.env` – local secrets (gitignored). **Not read/exposed in this audit.**
- `.gitignore` – ignores `node_modules`, `.env`, logs.
- `src/server.js` – app entry: loads env, configures Express/CORS/cookies/json, mounts `/api`, 404 handler, central error handler, starts server after `connectDB()`.
- `src/config/db.js` – MongoDB connection helper (`connectDB`, skips placeholder/missing URI).
- `src/config/cloudinary.js` – configures Cloudinary v2 from env.
- `src/routes/index.js` – mounts `/health`, `/auth`, `/tasks`, `/analytics`, `/ai`.
- `src/routes/auth.routes.js` – register/login/me/profile/profile photo routes.
- `src/routes/task.routes.js` – task CRUD/complete routes (all protected).
- `src/routes/analytics.routes.js` – `GET /overview` (protected).
- `src/routes/ai.routes.js` – `POST /generate-tasks` (protected + validation).
- `src/controllers/*.js` – request/response mapping; delegate to services; pass errors to `next`.
- `src/services/auth.service.js` – register/login/profile/profile-photo business logic.
- `src/services/task.service.js` – task CRUD/query/ownership enforcement.
- `src/services/analytics.service.js` – Mongo aggregation for overview.
- `src/services/ai.service.js` – Gemini prompt/call/parsing/validation/safe errors (no DB save).
- `src/services/cloudinary.service.js` – upload/delete image via Cloudinary stream/API.
- `src/models/User.js` – User schema.
- `src/models/Task.js` – Task schema.
- `src/middleware/auth.middleware.js` – cookie JWT auth, loads `req.user`.
- `src/middleware/validate.middleware.js` – Joi body validation.
- `src/middleware/upload.middleware.js` – multer memory upload for `profileImage`.
- `src/validators/*.js` – Joi schemas (auth/task/ai).
- `src/utils/token.js` – JWT sign/verify/maxAge.

## Frontend (`frontend/`)
- `package.json` – scripts (`dev/build/lint/preview`) and deps (React, Router, Axios, RHF, Zod, Recharts, Tailwind, react-hot-toast).
- `vite.config.js` – Vite + React + Tailwind plugins.
- `index.html` – SPA shell.
- `.env` – local frontend env (not read). `.gitignore` ignores `.env`.
- `docs/API_CONTRACTS.md` – existing frontend-side API contract notes (useful, but verify against backend).
- `src/main.jsx` – React entry.
- `src/App.jsx` – BrowserRouter + AuthProvider + Toaster + routes.
- `src/routes/index.jsx` – route map.
- `src/routes/ProtectedRoute.jsx` / `PublicOnlyRoute.jsx` – auth guards.
- `src/context/AuthContext.jsx` – session state (`user`, `authLoading`, `login/register/logout/updateUser/checkSession`).
- `src/services/api.js` – Axios instance (`baseURL`, `withCredentials`).
- `src/services/auth.service.js` – auth/profile API calls.
- `src/services/profile.service.js` – profile wrappers (duplicative of auth.service).
- `src/services/task.service.js` – task API calls.
- `src/services/ai.service.js` – AI generate API call.
- `src/services/analytics.service.js` – analytics fetch + normalization.
- `src/utils/*` – user/task/error helpers.
- `src/hooks/useAnalyticsOverview.js` – analytics fetch hook.
- `src/components/layout/*` – MainLayout/Sidebar/Header.
- `src/components/common/*` – Logo, Search/Filter, states, StatCard.
- `src/components/tasks/*` – Task table/card/form/badges.
- `src/components/charts/*` – Recharts charts.
- `src/components/landing/*` – landing navbar/preview.
- `src/pages/*` – Landing, Login, Register, Dashboard, Tasks, AIAssistant, Analytics, Profile.

## Notable structure observations
- Backend uses a clear Route -> Middleware -> Controller -> Service -> Model structure.
- Frontend uses pages + components + services + context; no Redux.
- No automated test files/scripts for unit/integration/e2e were found.
- No Docker/CI/deployment config files found.
