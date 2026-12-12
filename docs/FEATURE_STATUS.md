# SmartTask AI – Feature Status Audit

## Status legend
- **WORKING (verified by safe check):** code inspected and a safe check/test passed.
- **CODE PRESENT – NOT VERIFIED:** implementation exists but not runtime-verified with real services/browser.
- **PARTIALLY WORKING:** some parts verified, others missing or not verified.
- **NOT WORKING:** confirmed failure.
- **NOT IMPLEMENTED:** no implementation found.

## Safe checks actually performed
- Backend module import checks (Node ESM): `ai.service.js`, `ai.routes.js`, `routes/index.js` imported successfully.
- Frontend lint: `npm run lint` passed.
- Frontend build: `npm run build` passed (chunk-size warning only).
- No live server, no real MongoDB/Gemini/Cloudinary calls, no browser E2E.

## Feature audit

| Feature | Frontend | Backend | Database | External Service | Test Result | Status | Notes |
|---|---|---|---|---|---|---|---|
| App startup (frontend build) | Yes | N/A | N/A | N/A | `npm run build` passed | WORKING (build) | Dev runtime not manually launched in this audit. |
| Backend startup (module load) | N/A | Yes | Partial | N/A | AI/index routes import ok | CODE PRESENT – NOT VERIFIED | Full `npm run dev` + DB connect not executed. |
| Database connection logic | N/A | Yes | Yes | MongoDB | Code inspected only | CODE PRESENT – NOT VERIFIED | `connectDB()` skips placeholders; real connection not tested. |
| Registration | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | Needs Postman/browser test. |
| Login + cookie session | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | HTTP-only cookie flow not runtime-tested. |
| Auth session restore (`/me`) | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | Depends on cookie in browser. |
| Protected routes | Yes | Yes | N/A | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | Guard logic present. |
| Profile view/update | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | No runtime test. |
| Profile photo upload | Yes | Yes | Yes | Cloudinary | Code inspected | CODE PRESENT – NOT VERIFIED | Real Cloudinary upload not tested now. |
| Tasks create | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED |  |
| Tasks list/get | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED |  |
| Tasks update | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED |  |
| Tasks complete | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED |  |
| Tasks delete | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED |  |
| Search/filter tasks | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | Query params supported. |
| Dashboard | Yes | Partial | Yes | N/A | Code inspected | PARTIALLY WORKING | Stats/recent tasks wired; weekly chart expects `weeklyActivity` which backend overview does not provide. |
| Analytics overview | Yes | Yes | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | Endpoint/aggregation implemented. |
| Productivity-over-time chart | UI placeholder | No data series | No `completedAt` | N/A | Code inspected | NOT IMPLEMENTED | Intentionally omitted; needs `completedAt`. |
| AI task generation | Yes | Yes | N/A | Gemini | imports/lint/build passed | CODE PRESENT – NOT VERIFIED | Real Gemini call not executed. |
| AI selection UI | Yes | N/A | N/A | N/A | build/lint passed | CODE PRESENT – NOT VERIFIED | Manual browser test needed. |
| Save selected AI tasks | Yes | Uses existing tasks API | Yes | N/A | Code inspected | CODE PRESENT – NOT VERIFIED | Uses existing POST `/tasks`. |
| AI auto-save prevention | Yes | Yes | Yes | N/A | Code inspected | WORKING (by code evidence) | No DB write in AI service; save only on button. (Runtime still recommended.) |
| Logout | Yes (local) | No endpoint | N/A | N/A | Code inspected | PARTIALLY WORKING | Clears frontend state only; cookie not cleared server-side. |
| Frontend lint | Yes | N/A | N/A | N/A | passed | WORKING |  |
| Backend lint script | N/A | No script | N/A | N/A | checked `package.json` | NOT IMPLEMENTED | No `lint` script. |
| Automated tests | No | No | N/A | N/A | repo inspection | NOT IMPLEMENTED | No test files/scripts. |
| Deployment config | No | No | N/A | N/A | repo inspection | NOT IMPLEMENTED | No Docker/CI/Vercel/Render config found. |

## Confirmed issues / risks
1. **Critical security:** `backend/.env.example` contains real-looking secrets (Gemini/Cloudinary). Rotate and replace with placeholders.
2. **Auth/session:** no backend logout endpoint/cookie invalidation.
3. **Analytics mismatch:** Dashboard weekly activity chart has no backend `weeklyActivity` data.
4. **Productivity over time:** not implemented (no `completedAt`).
5. **No automated tests / no backend lint script / no deployment config.**
6. Minor: some UI strings contain encoding artifacts (display text).
7. `frontend/src/services/profile.service.js` duplicates auth profile calls.

## What to test manually next (priority)
1. Register/login/me cookie session in browser/Postman.
2. Tasks CRUD + ownership isolation (two users).
3. AI generate with real Gemini key/model; confirm no DB insert.
4. Save selected AI tasks; confirm only selected inserted.
5. Profile photo upload with real Cloudinary credentials.
6. Analytics overview with real task data.
7. Logout behavior and cookie persistence.
