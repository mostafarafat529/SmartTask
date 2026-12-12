# SmartTask AI – Interview Preparation

## 30-second explanation (non-technical)
SmartTask AI is a web app that helps people organize their work or study plans. Users can create and track tasks, see their progress, and use an AI assistant to turn a goal written in plain language into a ready-to-review task list. The important part is that the AI only suggests tasks — the user chooses what to save.

## 1-minute explanation
SmartTask AI is a full-stack task management app I built with React on the frontend and Node.js/Express/MongoDB on the backend. A user can register, log in, manage tasks with priorities/status/due dates, and view analytics. The AI feature uses Google Gemini through the backend: the user writes a goal, the backend asks Gemini for structured JSON task suggestions, validates them, and returns them to the frontend. Nothing is saved automatically; the user selects tasks and the frontend saves them through the existing tasks API. Authentication is JWT in an HTTP-only cookie, and task data is scoped per user.

## 3-minute technical explanation
The frontend is a React + Vite SPA with React Router, AuthContext for session state, Axios with `withCredentials`, and React Hook Form/Zod for form validation. Protected routes call `/api/auth/me` to restore the session.
The backend is Express with a route -> middleware -> controller -> service -> model structure. Joi validates request bodies, auth middleware verifies the JWT cookie and attaches `req.user`. Mongoose models define `User` and `Task`. Task queries are always scoped by `userId` from the token to enforce ownership.
The AI endpoint (`POST /api/ai/generate-tasks`) is protected and validated. The AI service sends a server-controlled system instruction plus the user prompt to Gemini using `@google/genai`, requests JSON, parses and normalizes the result, rejects non-task prompts, and returns safe suggestions without writing to MongoDB. Selected suggestions are saved by reusing the normal task creation API.
Analytics uses MongoDB aggregation to return totals, completion rate, status/priority breakdown, and recent tasks.

## Architecture (short)
- Frontend: React SPA, route guards, service layer, context state.
- Backend: Express REST API, middleware, controllers, services.
- DB: MongoDB (User, Task).
- External: Gemini (AI suggestions), Cloudinary (profile image).

## Common interview questions & answers

**Q: Where is the JWT stored?**  
A: In an HTTP-only cookie named `token`, set by backend on login. Frontend uses Axios `withCredentials:true`; it does not store token in localStorage.

**Q: How do you prevent one user from accessing another user's tasks?**  
A: Auth middleware identifies user from JWT. Task service queries by `{ _id: taskId, userId: req.user._id }`, so only owned tasks are returned/modified.

**Q: Does Gemini save tasks directly?**  
A: No. Gemini only returns suggestions. The backend validates them and returns them. The frontend saves only selected items via `POST /api/tasks`.

**Q: How do you handle bad AI output?**  
A: Server-side prompt validation, strict system instruction, JSON parsing, schema-like normalization/validation, max task count, dedupe, safe error mapping.

**Q: Why separate controller and service?**  
A: Controllers handle HTTP req/res; services hold business logic. This keeps code easier to test, read, and reuse.

**Q: What is the difference between auth and authorization?**  
A: Authentication proves who the user is (JWT/login). Authorization checks what they can access (task ownership by userId).

**Q: What would you improve next?**  
A: Add backend logout/cookie clear, add automated tests, add `completedAt` for productivity-over-time analytics, add rate limiting, fix `.env.example` secret exposure, add deployment config.

## Challenges / decisions (from real code)
- Kept AI generation and task persistence separate for safety/user control.
- Used server-side validation for both user input and AI output.
- Returned normalized analytics shape for frontend charts.
- Chose cookie auth to avoid storing JWT in JS-accessible storage.

## Why these technologies (project-specific)
- **React/Vite:** fast SPA UI and component-based pages.
- **React Router:** public/protected page navigation.
- **Context API:** simple global auth/session state.
- **Axios:** centralized API client with credentials.
- **Node/Express:** simple REST API layer.
- **MongoDB/Mongoose:** flexible document storage and schemas for users/tasks.
- **JWT + bcrypt:** stateless auth and secure password hashing.
- **Joi:** backend request validation.
- **Zod/RHF:** frontend form validation/UX.
- **Gemini + @google/genai:** natural-language task generation.
- **Cloudinary + Multer:** profile image upload/storage.
- **Recharts:** analytics charts.

## Honest audit note
Frontend lint/build and backend AI module import checks passed. Full live E2E (real DB/Gemini/Cloudinary/browser) was not executed in this audit, so runtime features are documented as code-present/not-fully-verified where appropriate.
