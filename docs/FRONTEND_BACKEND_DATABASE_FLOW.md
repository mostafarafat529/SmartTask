# SmartTask AI – Frontend, Backend, Database Flow

## Integration map (end-to-end)

| # | Workflow | Frontend page/component | Frontend function/service | API endpoint | Backend route | Middleware | Controller | Service | DB/External op | Frontend update |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Register | `pages/Register.jsx` | `useAuth().register` -> `services/auth.service.register` | `POST /api/auth/register` | `auth.routes.js` | `validate(registerSchema)` | `auth.controller.register` | `auth.service.register` | `User.findOne`, `bcrypt.hash`, `User.create` | toast + navigate `/login` |
| 2 | Login | `pages/Login.jsx` | `useAuth().login` -> `services/auth.service.login` | `POST /api/auth/login` | `auth.routes.js` | `validate(loginSchema)` | `auth.controller.login` | `auth.service.login` | `User.findOne`, `bcrypt.compare`, JWT sign; set cookie | AuthContext user set + navigate `/dashboard` |
| 3 | Load current user | `context/AuthContext.jsx` (on mount) | `checkSession` -> `auth.service.getCurrentUser` | `GET /api/auth/me` | `auth.routes.js` | `authenticate` | `auth.controller.me` | middleware loads user | `User.findById` | set user / clear user |
| 4 | Create task | `pages/Tasks.jsx` + `TaskFormModal.jsx` | `taskService.createTask` | `POST /api/tasks` | `task.routes.js` | `authenticate`, `validate(createTaskSchema)` | `task.controller.createTask` | `task.service.createTask` | `Task.create` (+populate) | toast, reload tasks |
| 5 | Get all tasks | `pages/Tasks.jsx` / `Dashboard.jsx` | `taskService.getTasks` | `GET /api/tasks` | `task.routes.js` | `authenticate` | `task.controller.getTasks` | `task.service.getTasks` | `Task.find({userId,...})` | render list/recent tasks |
| 6 | Update task | `Tasks.jsx` + `TaskFormModal.jsx` | `taskService.updateTask` | `PATCH /api/tasks/:id` | `task.routes.js` | `authenticate`, `validate(updateTaskSchema)` | `task.controller.updateTask` | `task.service.updateTask` | `Task.updateOne` then `findOne` | toast, reload |
| 7 | Complete task | `Tasks.jsx` / `TaskCard.jsx` / `TaskTable.jsx` | `taskService.completeTask` | `PATCH /api/tasks/:id/complete` | `task.routes.js` | `authenticate` | `task.controller.completeTask` | `task.service.completeTask` | `Task.updateOne` status=completed | toast, reload |
| 8 | Delete task | `Tasks.jsx` | `taskService.deleteTask` | `DELETE /api/tasks/:id` | `task.routes.js` | `authenticate` | `task.controller.deleteTask` | `task.service.deleteTask` | `Task.findOneAndDelete` | confirm + toast + reload |
| 9 | Search/filter tasks | `Tasks.jsx`, `Header.jsx` | URL params + `taskService.getTasks` | `GET /api/tasks?search=&status=&priority=` | `task.routes.js` | `authenticate` | `task.controller.getTasks` | `task.service.getTasks` | Mongo query `$or` regex / filters | filtered UI |
| 10 | Generate AI suggestions | `pages/AIAssistant.jsx` | `aiService.generateTasks` | `POST /api/ai/generate-tasks` | `ai.routes.js` | `authenticate`, `validate(generateTasksSchema)` | `ai.controller.generateTasks` | `ai.service.generateTasks` | Gemini API call (no DB) | suggestions rendered |
| 11 | Save selected AI suggestions | `pages/AIAssistant.jsx` | `taskService.createTask` (per selected) | `POST /api/tasks` | `task.routes.js` | `authenticate`, `validate(createTaskSchema)` | `task.controller.createTask` | `task.service.createTask` | `Task.create` | remove saved items, toast |
| 12 | Load dashboard/analytics | `Dashboard.jsx`, `Analytics.jsx`, `hooks/useAnalyticsOverview.js` | `analyticsService.getOverview` | `GET /api/analytics/overview` | `analytics.routes.js` | `authenticate` | `analytics.controller.getAnalyticsOverview` | `analytics.service.getOverview` | Mongo aggregate/find | charts/stats render |
| 13 | Update profile | `pages/Profile.jsx` | `authService.updateProfile` + `updateUser` | `PATCH /api/auth/profile` | `auth.routes.js` | `authenticate`, `validate(updateProfileSchema)` | `auth.controller.updateProfile` | `auth.service.updateProfile` | `User.findById/save` | context user updated |
| 14 | Upload profile image | `pages/Profile.jsx` | `authService.uploadProfilePhoto` | `PATCH /api/auth/profile/photo` | `auth.routes.js` | `authenticate`, `uploadProfilePhoto` | `auth.controller.updateProfilePhoto` | `auth.service.updateProfilePhoto` | Cloudinary upload + `User.save` (+optional old delete) | avatar/context updated |

## Mermaid: Login flow
```mermaid
sequenceDiagram
  participant U as User
  participant FE as React (Login/AuthContext)
  participant API as Express /api/auth/login
  participant S as auth.service
  participant DB as MongoDB

  U->>FE: submit email/password
  FE->>API: POST /auth/login (cookie-enabled)
  API->>S: validate + controller
  S->>DB: find user by email
  S->>S: bcrypt.compare + jwt.sign
  API-->>FE: 200 + set-cookie token + user
  FE->>FE: set user in AuthContext, navigate /dashboard
```

## Mermaid: AI generate + save selected
```mermaid
sequenceDiagram
  participant U as User
  participant FE as AIAssistant.jsx
  participant AI as /api/ai/generate-tasks
  participant G as Gemini
  participant T as /api/tasks
  participant DB as MongoDB

  U->>FE: Enter prompt + Generate
  FE->>AI: POST {prompt} (cookie)
  AI->>G: generateContent(systemInstruction + prompt)
  G-->>AI: JSON tasks
  AI-->>FE: validated suggestions (no DB save)
  FE->>U: show selectable suggestions
  U->>FE: Select + Save Selected
  FE->>T: POST /tasks for each selected task
  T->>DB: Task.create({..., userId})
  DB-->>T: saved task
  T-->>FE: 201 per task
  FE->>FE: remove saved suggestions + toast
```

## Mermaid: Protected request
```mermaid
flowchart LR
  A[React service call] --> B[Axios withCredentials]
  B --> C[Express route]
  C --> D[authenticate middleware reads cookie token]
  D --> E[controller]
  E --> F[service]
  F --> G[(MongoDB)]
  G --> F --> E --> H[JSON response]
  H --> A
```


## Notes
- Analytics "weeklyActivity" is not provided by backend overview endpoint; Dashboard chart may show no data.
- There is no backend logout endpoint; logout is frontend state clear only.
