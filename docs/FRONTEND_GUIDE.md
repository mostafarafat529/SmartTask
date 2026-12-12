# SmartTask AI – Frontend Guide

## Stack (from `frontend/package.json`)
- React 19 + Vite 8, React Router DOM 7, Axios, Tailwind CSS 4.
- Forms/validation: React Hook Form + Zod (`@hookform/resolvers`).
- UI feedback: `react-hot-toast`.
- Charts: `recharts`.
- Icons: `react-icons`.

## Entry / app composition
- `src/main.jsx` – mounts React app into `#root`, renders `<App />` in `StrictMode`.
- `src/App.jsx` – wraps app with `BrowserRouter` and `AuthProvider`, renders `AppRoutes` and global `Toaster`.

## Routing (`src/routes/index.jsx`)
- Public: `/` -> `Landing`.
- Public-only (guarded by `PublicOnlyRoute`): `/login`, `/register`.
- Protected (guarded by `ProtectedRoute` + `MainLayout`): `/dashboard`, `/tasks`, `/ai-assistant`, `/analytics`, `/profile`.
- Fallback: `*` redirects to `/`.

### Route guards
- `ProtectedRoute.jsx` – uses `useAuth()`. While `authLoading` shows loading screen; if not authenticated redirects to `/login` with `state.from`; else renders `<Outlet />`.
- `PublicOnlyRoute.jsx` – while loading shows loading; if authenticated redirects to `/dashboard`; else renders outlet.

## Auth state (`src/context/AuthContext.jsx`)
- `AuthProvider` holds `user` and `authLoading`.
- On mount: `checkSession()` calls `authService.getCurrentUser()` (`GET /auth/me`). Success sets normalized user; 401/cancel sets null.
- Exposes: `user`, `isAuthenticated`, `authLoading`, `checkSession`, `login`, `register`, `logout` (local state clear only), `updateUser`.
- `normalizeUser()` (`utils/user.js`) normalizes id/name/email/avatar/profileImage.

## API layer
- `src/services/api.js` – Axios instance with `baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'`, `withCredentials: true`.
- `auth.service.js` – register/login/getCurrentUser/updateProfile/uploadProfilePhoto.
- `task.service.js` – getTasks/getTask/createTask/updateTask/deleteTask/completeTask; builds query params for status/priority/search.
- `ai.service.js` – `generateTasks(prompt)` -> POST `/ai/generate-tasks`.
- `analytics.service.js` – `getOverview()` and normalizes backend shape (adds aliases for dashboard).
- `profile.service.js` – duplicate wrappers for profile endpoints (not the main ones used by pages).
- `utils/getErrorMessage.js` – extracts API message/fallback.

## Layout
- `components/layout/MainLayout.jsx` – sidebar + header + `<Outlet />`; passes auth user.
- `Sidebar.jsx` – nav links (Dashboard/My Tasks/AI Assistant/Analytics), profile link, responsive mobile drawer.
- `Header.jsx` – page title, search bar (dashboard/tasks routes) that updates URL `?search=`, user menu (profile/logout).

## Pages (actual)

### Landing (`pages/Landing.jsx`)
- Marketing/product page with CTA links to register/login and feature/preview sections. No API calls.

### Register (`pages/Register.jsx`)
- RHF+Zod form (name/email/password/confirm). Calls `register()` from context then navigates to `/login`.
- Handles loading/validation errors/toast.

### Login (`pages/Login.jsx`)
- RHF+Zod form (email/password). Calls `login()` then navigates to `/dashboard`.

### Dashboard (`pages/Dashboard.jsx`)
- Uses `useAuth()` for greeting, `useAnalyticsOverview()` for stats/charts, and local effect to fetch recent tasks (`taskService.getTasks`, first 5).
- Shows stat cards, recent tasks, weekly activity and priority distribution charts. Handles loading/error/empty states.

### Tasks (`pages/Tasks.jsx`)
- Main task workspace. Reads filters from URL search params (`search/status/priority`).
- Loads tasks via `taskService.getTasks(filters, {signal})`.
- Supports create/edit modal (`TaskFormModal`), complete, delete with confirmation, refresh, filter/search/reset.
- Updates URL params for filters; reloads on changes.

### AI Assistant (`pages/AIAssistant.jsx`)
- Local state: prompt, suggestions, selectedIds, generating/saving/errors.
- Generate: validates non-empty prompt, calls `aiService.generateTasks(prompt)`, stores normalized suggestions (with localId), selects all by default.
- Save selected: maps selected suggestions to task payloads and calls `taskService.createTask()` for each using `Promise.allSettled`; removes saved ones; shows toasts. No auto-save.
- UI shows loading/error/empty/selection count.

### Analytics (`pages/Analytics.jsx`)
- Uses `useAnalyticsOverview()` hook.
- Renders overview stat cards, completion rate bar, status pie chart, priority bar chart, recent tasks table/cards.
- "Productivity Over Time" is an explicit placeholder (no reliable `completedAt` series from backend).

### Profile (`pages/Profile.jsx`)
- Loads current user from context and resets RHF form.
- Profile update: PATCH `/auth/profile` via `authService.updateProfile`; updates auth context.
- Photo upload: validates type/size client-side, previews locally, uploads multipart via `authService.uploadProfilePhoto`; updates context.
- Uses loading/error states.

## Reusable components
- Common: `LoadingState`, `ErrorState`, `EmptyState`, `SearchBar`, `FilterDropdown`, `StatCard`, `Logo`.
- Tasks: `TaskTable`, `TaskCard`, `TaskFormModal` (RHF+Zod), `StatusBadge`, `PriorityBadge`.
- Charts: `WeeklyActivityChart`, `PriorityDistributionChart`, `StatusDistributionChart`, `PriorityBarChart`.
- Landing: `LandingNavbar`, `ProductPreview`.

## Frontend data flow (typical)
User action -> page/component handler -> service function (Axios) -> `/api/...` request (cookie included) -> backend JSON -> component state/context update -> UI rerender.

Example (create task): `Tasks.jsx` opens modal -> `TaskFormModal` validates with Zod -> `onSave(toTaskPayload)` -> `taskService.createTask` -> POST `/tasks` -> success toast + reload list.

## Validation / UX behavior
- Client validation with Zod in forms (register/login/profile/task/AI prompt non-empty check in page).
- Server validation errors returned as API messages; `getErrorMessage()` shows them.
- Loading/disabled states prevent duplicate submits in key flows.
- Search/filter state is URL-driven on Tasks page.
- Task filters/search are sent as query params.

## Notable frontend observations
- `profile.service.js` duplicates profile calls already present in `auth.service.js`.
- Dashboard weekly chart expects `weeklyActivity` data; backend analytics currently does not provide it (normalizer returns empty array), so chart shows "No activity data available yet".
- Some UI text has minor encoding artifacts in a few files (display-only).
- No logout API call; only local auth state cleared.
