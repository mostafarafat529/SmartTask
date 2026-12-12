# SmartTask AI Frontend API Contracts

This document records the API boundary used by the frontend. The frontend base URL is configured with `VITE_API_URL` (default: `http://localhost:5000/api`). Authentication uses an HTTP-only `token` cookie; no JWT is stored in `localStorage` or `sessionStorage`.

## Implemented backend endpoints

### Auth

| Method | Path | Body | Success response |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `{ name, email, password }` | `{ success, message, data: { user } }` |
| POST | `/api/auth/login` | `{ email, password }` | `{ success, message, data: { user } }` and sets the HTTP-only cookie |
| GET | `/api/auth/me` | none | `{ success, message, data: { user } }` |
| PATCH | `/api/auth/profile` | `{ name?: string, email?: string }` (at least one field) | `{ success, message, data: { user } }` |
| PATCH | `/api/auth/profile/photo` | `multipart/form-data`, field name `profileImage` (JPEG/PNG/WEBP, max 5 MB) | `{ success, message, data: { user } }` |

Observed user shape:

```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "profileImage": { "url": "string", "publicId": "string" },
  "createdAt": "date",
  "updatedAt": "date"
}
```

Notes:
- `PATCH /api/auth/profile` validates with Joi, updates only `name`/`email`, normalizes email (trim + lowercase), rejects duplicate emails with `409`, and never updates the password.
- `PATCH /api/auth/profile/photo` accepts a single image (`image/jpeg`, `image/png`, `image/webp`, max 5 MB) via Multer memory storage, uploads to Cloudinary (`smarttask/profiles`), stores only `secure_url` and `public_id`. When replacing an existing photo, the new image is uploaded and saved to MongoDB before the old Cloudinary asset is deleted; if the DB update fails after upload, the newly uploaded asset is deleted.
- Both profile endpoints require authentication and identify the user from the auth cookie (`req.user._id`); the frontend never sends a `userId`.

### Tasks

All task endpoints require authentication.

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/tasks?status=...&priority=...&search=...` | `status` and `priority` are optional filters. `search` matches title or description. |
| POST | `/api/tasks` | Creates a task for the authenticated user. |
| GET | `/api/tasks/:id` | Returns one owned task. |
| PATCH | `/api/tasks/:id` | Updates one owned task. |
| DELETE | `/api/tasks/:id` | Deletes one owned task. |
| PATCH | `/api/tasks/:id/complete` | Sets status to `completed`. |

Observed task shape:

```json
{
  "_id": "string",
  "userId": "string",
  "title": "string",
  "description": "string",
  "priority": "low | medium | high",
  "status": "pending | in-progress | completed",
  "dueDate": "date | null",
  "estimatedMinutes": 45,
  "createdAt": "date",
  "updatedAt": "date"
}
```

Validation limits used by the frontend:

- `title`: 2-100 characters
- `description`: up to 500 characters
- `priority`: `low`, `medium`, `high`
- `status`: `pending`, `in-progress`, `completed`
- `estimatedMinutes`: positive whole number (UI limit: 1-10080)
- `dueDate`: date input converted to ISO string, or `null`

The current backend contract has no way to clear an existing `estimatedMinutes`
value. The frontend omits the field when the input is blank; the backend keeps
the previous value until an explicit unset contract is agreed.

## Missing or unresolved backend contracts

These endpoints are not implemented in the current backend and must not be treated as working.

### Logout

Required contract:

- Route: to be agreed with the backend team
- Clears the HTTP-only `token` cookie
- Response: `{ success, message }`

Until this exists, Logout clears frontend auth state only. The browser cookie remains until it expires or the backend clears it.

### Analytics overview

`GET /api/analytics/overview` is in the agreed endpoint list, but no backend route currently exists. The frontend calls it and shows an error/empty state when it is unavailable.

Assumed response shape for integration (not yet confirmed by the backend):

```json
{
  "success": true,
  "message": "Analytics overview fetched successfully",
  "data": {
    "summary": {
      "totalTasks": 0,
      "completedTasks": 0,
      "pendingTasks": 0,
      "completionRate": 0
    },
    "weeklyActivity": [
      { "day": "Mon", "planned": 0, "completed": 0 }
    ],
    "priorityDistribution": [
      { "label": "High", "count": 0 },
      { "label": "Medium", "count": 0 },
      { "label": "Low", "count": 0 }
    ],
    "timeStats": {
      "averageTaskDurationMinutes": 0,
      "totalFocusMinutesPlanned": 0,
      "totalFocusMinutesCompleted": 0
    }
  }
}
```

The chart components only render values supplied through props. They do not generate sample analytics data. `summary.completionRate` is assumed to be a percentage number from 0 to 100, not a decimal fraction.
