# PathPilot API Contracts

All API endpoints are mounted under `/api` and return a consistent JSON envelope:
- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": [] } }`

## Active Route Groups (`backend/src/routes/index.js`)
- `GET /api/health` — Database & service health check.
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me` — Student authentication with `httpOnly` `SameSite=Lax` refresh cookies (`pathpilot_refresh_token`).
- `/api/students` — Profile (`GET/POST/PUT /me`), role switch (`PATCH /me/target-role`), resume upload/review/delete (`GET/POST/DELETE /resume`, `PUT /resume/review`), baseline (`GET/POST /skill-baseline`, `PUT /skill-baseline/:skillId`), roadmap (`GET /roadmap`), tasks (`GET/PUT /skills/:skillId/tasks`), evidence (`GET/POST /evidence`, `PUT/DELETE /evidence/:id`).
- `/api/roles` — Publicly readable `GET /`, `GET /compare?roleA=&roleB=`, `GET /:id`, `GET /:id/requirements`.
- `/api/skills` — Publicly readable `GET /`, `GET /:id`; authenticated `GET /:id/detail`.
- `/api/assessments` — `GET /topics`, `GET /history`, `POST /start`, `GET /:attemptId/questions`, `POST /:attemptId/check-answer` (Practice Mode), `POST /:attemptId/submit` (server-verified timer, question ownership, and deduplication), `GET /:attemptId/result`, `GET /:attemptId/review`.
- `/api/skill-gaps` — `GET /me`, `POST /recompute` (3-state classification: `confirmed_gap`, `needs_more_evidence`, `requirement_met`).
- `/api/readiness` — `GET /me`, `GET /me/history`.
- `/api/recommendations` — `GET /me`, `GET /coach` (rule-based Career Coach), `POST /generate`, `POST /:id/dismiss`.
- `/api/preparation` — `GET /me`, `POST /me`, `PUT /me/:id`, `DELETE /me/:id`.
- `/api/dsa` — `GET /topics`, `POST /problems`, `PUT /problems/:problemId/progress`.
- `/api/planner` — `GET /`, `PUT /target`, `POST /tasks`, `PATCH /tasks/:id`, `DELETE /tasks/:id`.
- `/api/interview-prep` — `GET /questions`, `PUT /questions/:questionId`, `GET/POST /mocks`, `GET/POST /star`, `DELETE /star/:id`.
- `/api/applications` — `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id`.
