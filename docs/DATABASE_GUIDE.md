# SmartTask AI – Database Guide

## Database / ODM
- MongoDB with Mongoose (`backend/src/config/db.js`, `backend/src/models/*.js`).
- Connection string comes from `MONGODB_URI` env var. `.env.example` shows an Atlas-style URI format (actual credentials must not be committed).

## Connection behavior (`src/config/db.js`)
- `connectDB()`:
  - if `MONGODB_URI` missing -> warns and returns `false`.
  - if URI still has placeholders (`YOUR_...`/`<...>`) -> warns and returns `false`.
  - otherwise `mongoose.connect(uri)`; logs success/failure and returns boolean.

## Models

### User (`src/models/User.js`)
Collection: `users` (Mongoose default)

| Field | Type | Required | Constraints/Default | Notes |
|---|---|---|---|---|
| `name` | String | Yes | trim, minlength 2, maxlength 50 | |
| `email` | String | Yes | unique, lowercase, trim, regex email format | Used for login/identity |
| `password` | String | Yes | minlength 6 | Stores bcrypt hash (never returned by safe mapping) |
| `profileImage.url` | String | No | default `''` | Cloudinary secure URL |
| `profileImage.publicId` | String | No | default `''` | Cloudinary public id for replacement/deletion |
| `createdAt`/`updatedAt` | Date | auto | timestamps true | |

### Task (`src/models/Task.js`)
Collection: `tasks`

| Field | Type | Required | Constraints/Default | Notes |
|---|---|---|---|---|
| `userId` | ObjectId (`ref: User`) | Yes | required | Owner reference |
| `title` | String | Yes | trim, minlength 2, maxlength 100 | searchable |
| `description` | String | No | default `''`, maxlength 500 | searchable |
| `priority` | String | No | enum `low|medium|high`, default `medium` | |
| `status` | String | No | enum `pending|in-progress|completed`, default `pending` | |
| `dueDate` | Date | No | none | optional |
| `estimatedMinutes` | Number | No | min 1 | optional |
| `createdAt`/`updatedAt` | Date | auto | timestamps true | |

No custom indexes were defined beyond schema defaults (`_id`, unique email index from schema).

## Relationship
- **One User -> many Tasks**.
- Relationship is stored on Task via `userId` referencing `User`.

```mermaid
erDiagram
  USER ||--o{ TASK : owns
  USER {
    ObjectId _id
    string name
    string email
    string passwordHash
    string profileImage_url
    string profileImage_publicId
    date createdAt
    date updatedAt
  }
  TASK {
    ObjectId _id
    ObjectId userId
    string title
    string description
    string priority
    string status
    date dueDate
    number estimatedMinutes
    date createdAt
    date updatedAt
  }
```

## Ownership / data isolation (how it works)
- Auth middleware verifies JWT cookie and loads the user, sets `req.user`.
- Services use `req.user._id` (never client-supplied userId) to scope DB operations.
- Task service examples:
  - list: `Task.find({ userId, ...filters })`
  - get/update/delete/complete: `findOne/updateOne/findOneAndDelete({ _id: taskId, userId })`
- Analytics aggregates with `$match: { userId: ObjectId(req.user._id) }`.
- This prevents one user from reading/modifying another user's tasks (returns not found when no owned match).

## Task lifecycle DB effects
- Create: inserts Task with `userId` from authenticated user.
- Update: updates only owned task fields.
- Complete: sets owned task `status` to `completed`.
- Delete: removes owned task.
- Read/list: returns only owned tasks.

## Profile photo DB effects
- Upload stores Cloudinary result in `user.profileImage.{url,publicId}`.
- Replacing photo: uploads new image, saves new metadata, then attempts to delete old Cloudinary image (old delete failure is logged but does not fail update).

## Notable DB observations
- There is **no `completedAt` field**. Analytics productivity-over-time is therefore not implemented from reliable completion timestamps.
- `Task` has no index on `userId`/`status`/`priority` (small app likely fine; could matter at scale).
- `connectDB()` returns false on failure but server still starts.
