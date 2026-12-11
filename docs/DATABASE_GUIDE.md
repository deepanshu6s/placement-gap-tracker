# PathPilot Database Guide

Database: **PostgreSQL 15** managed via `node-pg-migrate` (`backend/src/db/migrations/`).

## Applied Migrations
1. `1728441600000_initial-schema.js` — Core 20 tables (`users`, `refresh_tokens`, `student_profiles`, `faculty_profiles`, `faculty_batch_scope`, `career_roles`, `skills`, `role_skill_requirements`, `questions`, `question_options`, `assessment_configs`, `assessment_attempts`, `attempt_questions`, `attempt_answers`, `student_skill_scores`, `skill_gaps`, `readiness_scores`, `readiness_score_history`, `preparation_activities`, `recommendations`).
2. `1728900000000_student_skill_baselines.js` — `student_skill_baselines`.
3. `1729000000000_learning_workspace_and_evidence.js` — `student_task_progress`, `student_evidence`, and `questions.explanation` / `concept_tested`.
4. `1734000000000_pathpilot_platform_tables.js` — `student_resumes`, `career_roles.metadata`, expanded `chk_proficiency_level`, `assessment_attempts` mode/timer columns, `dsa_topics`, `dsa_problems`, `student_dsa_progress`, `study_targets`, `study_plan_tasks`, `student_evidence` extensions, `student_task_progress.time_spent_minutes`, `interview_questions`, `student_interview_progress`, `mock_interviews`, `behavioral_star_entries`, and `job_applications`.

## Commands (Windows PowerShell)
```powershell
docker compose up -d postgres
cd backend
npm run migrate:up
npm run seed
```
