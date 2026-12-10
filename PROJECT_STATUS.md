# PathPilot Project Status

## Current Architecture & Phase
- **Product Scope**: Student-first placement readiness platform (**PathPilot**). Faculty/TPO and college-ERP endpoints/UI have been removed.
- **Authentication & Security**:
  - Refresh tokens are issued in `httpOnly`, `SameSite=Lax` cookies (`/api/auth`) with single-flight concurrent refresh locking on the frontend (`frontend/src/services/api.js`).
  - `POST /api/auth/logout` enforces `authenticate` middleware and revokes both refresh tokens and cookies.
  - `AssessmentService.submitAttempt` enforces server-side timer expiration, `attempt_questions` ownership, and duplicate `question_id` rejection.
  - `backend/.env.example` uses placeholder secrets. **Security Note**: Any secrets previously committed in earlier git history must be rotated in local/deployed `.env` files.
- **Database Schema**:
  - Forward migration `backend/src/db/migrations/1734000000000_pathpilot_platform_tables.js` adds `student_resumes`, `career_roles.metadata`, expanded `student_skill_baselines` scale, `assessment_attempts` mode/timer fields, `dsa_topics`, `dsa_problems`, `student_dsa_progress`, `study_targets`, `study_plan_tasks`, `student_evidence` extensions, `interview_questions`, `student_interview_progress`, `mock_interviews`, `behavioral_star_entries`, and `job_applications`.
  - Seed script: `npm run seed` (`backend/src/db/seed.js`) and development-only `npm run seed:demo` (`backend/src/db/seeds/demo_seed.js`).
- **Frontend**:
  - Redesigned with the PathPilot palette (`#101828` deep navy sidebar, `#6658E8` indigo, `#12B891` teal, `#F4B45F` amber, `#F5F7FC` canvas).
  - Refactored `DashboardPage.jsx` and `SkillDetailPage.jsx`, consolidated `Modal.jsx` and `evidenceConstants.js`, and added `HowItWorksPage`, `ExploreRolesPage`, `RoleComparisonPage`, `SkillGapsPage`, `QuizCenterPage`, `DsaStudioPage`, `StudyPlannerPage`, `InterviewPrepPage`, `ApplicationTrackerPage`, `ProgressAnalyticsPage`, `CareerCoachPage`, `ProfilePage`, and `SettingsPage`.
