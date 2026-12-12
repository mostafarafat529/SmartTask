# SmartTask AI – Run Project

## Requirements
- Node.js (project uses modern ESM; Node 20+ recommended). `@google/genai` README warns Node 24+ for upcoming SDK major; installed package works in this repo context but verify locally.
- npm.
- MongoDB (local or Atlas URI).
- Gemini API key + model name (for AI feature).
- Cloudinary account (for profile photo upload feature).

## 1) Backend setup
```powershell
cd "D:\Full Stack\SmartTask\SmartTask-AI\backend"
npm install
```

Create `backend/.env` (do not commit). Use variable names from `.env.example`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MONGODB_URI=<your-mongodb-uri>
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=<your-gemini-api-key>
GEMINI_MODEL=<your-gemini-model>
CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-cloudinary-api-key>
CLOUDINARY_API_SECRET=<your-cloudinary-api-secret>
```

Start backend:
```powershell
npm run dev
# or
npm start
```
Expected: server starts on port 5000 (default). Check `GET http://localhost:5000/api/health`.

## 2) Frontend setup
```powershell
cd "D:\Full Stack\SmartTask\SmartTask-AI\frontend"
npm install
```

Optional `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:
```powershell
npm run dev
```
Vite default URL: `http://localhost:5173`.

## 3) Build / lint
Frontend:
```powershell
npm run lint
npm run build
npm run preview
```
Backend has no lint/test script; startup scripts are `npm run dev` and `npm start`.

## 4) How frontend connects to backend
- `frontend/src/services/api.js` uses `baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'` and `withCredentials:true`.
- Backend CORS allows `FRONTEND_URL` and credentials.

## 5) Common startup issues
- **Mongo not connecting:** check `MONGODB_URI`; `db.js` skips placeholder values.
- **401 on protected routes:** login first; ensure cookies are sent; frontend/backend on allowed origins.
- **CORS errors:** set `FRONTEND_URL` to actual frontend origin.
- **JWT errors:** set real `JWT_SECRET` (not placeholder).
- **AI errors:** set `GEMINI_API_KEY` and `GEMINI_MODEL`; check quota/model availability.
- **Cloudinary upload fails:** set all 3 Cloudinary env vars; check account permissions.
- **Port conflict:** change `PORT` and update `VITE_API_URL`.

## 6) Security note
Do not commit `.env` files. Replace any real secrets in `backend/.env.example` with placeholders and rotate any exposed credentials.
