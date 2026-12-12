# SmartTask AI – Project Overview

## 1. Product idea (verified from code)
SmartTask AI is a full-stack task/workspace web app (React + Node.js/Express + MongoDB) with an AI assistant that turns a natural-language goal into structured task suggestions. The product name appears in `frontend/src/components/common/Logo.jsx`, `frontend/index.html` (title), and landing page copy.

## 2. Problem it solves
From the implemented UI/features:
- Helps a user organize work/study goals into actionable tasks.
- Keeps tasks in one place with status, priority, due date, and time estimate.
- Shows progress/analytics (counts, completion rate, status/priority breakdown).
- Uses AI to reduce the effort of breaking a goal into tasks (suggestions the user reviews before saving).

## 3. Target users
- Students and individual professionals/knowledge workers who want a simple personal task planner (inferred from landing copy and example prompts like study/exam/workout/work tasks).
- Single-user authenticated workspace (each task is owned by a user).

## 4. Core features (found in code)
- Public landing page (`/`).
- Registration and login (cookie/JWT session).
- Protected workspace: Dashboard, My Tasks, AI Assistant, Analytics, Profile.
- Task CRUD + mark complete + search/filter by status/priority.
- AI task generation (suggestions only) and saving selected suggestions via existing Tasks API.
- Analytics overview (totals, completion rate, status/priority counts, recent tasks).
- Profile name/email update and profile photo upload (Cloudinary).
- Logout (frontend state clear; no backend logout endpoint found).

## 5. User journey
1. User opens `/` (Landing) and sees product value/CTA.
2. User registers (`/register`) or logs in (`/login`).
3. On success, frontend stores user in React context (not token in localStorage) and navigates to `/dashboard`.
4. Protected routes rely on `AuthContext` calling `/api/auth/me` on load to restore session from HTTP-only cookie.
5. User manages tasks in `/tasks` (create/edit/complete/delete/filter/search).
6. User opens `/ai-assistant`, writes a goal, generates suggestions, selects some, saves selected tasks.
7. User views `/analytics` and `/dashboard` summaries.
8. User updates profile/photo in `/profile`.

## 6. Role of AI
AI (Google Gemini via `@google/genai`, backend only) generates **task suggestions** from a prompt. It does **not** save tasks to MongoDB. The frontend saves only user-selected suggestions by calling the existing `POST /api/tasks` endpoint.

## 7. What makes it different from a normal to-do list
- Natural-language to structured task suggestions (AI-assisted planning).
- Selection/review step before saving AI suggestions.
- Built-in analytics/dashboard views.
- Priority + estimated time + due date fields.

## 8. High-level architecture
- **Frontend:** React 19 + Vite + React Router + Tailwind + Axios + React Hook Form/Zod + Recharts. Session state in `AuthContext`.
- **Backend:** Node.js (ESM) + Express 5 + Mongoose + Joi + JWT cookie auth + Multer + Cloudinary + `@google/genai`.
- **Database:** MongoDB (Mongoose models `User`, `Task`).
- **External services:** MongoDB, Gemini API, Cloudinary.

## 9. How parts connect (summary)
Browser (React) -> Axios (`withCredentials`) -> Express `/api/*` -> middleware (auth/validate/upload) -> controller -> service -> Mongoose/MongoDB or Gemini/Cloudinary -> JSON response -> React state/UI.

## 10. Verification note
Based on source inspection plus limited safe checks: backend module import checks passed; frontend `npm run lint` and `npm run build` passed. Live end-to-end runtime behavior (real DB/Gemini/Cloudinary/browser) was **not** fully executed in this audit.
