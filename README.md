# PathPilot — Placement Readiness & Skill Gap Platform

> **Know your gaps. Build your path. Get placement-ready.**

PathPilot is a student-first placement preparation and career-readiness platform built on the PERN stack (PostgreSQL 15, Express 4, React 18 + Vite, Node.js). It connects resume parsing, target career role benchmarks, diagnostic assessments, 3-state skill-gap analysis, personalized roadmaps, DSA practice, study planning, portfolio evidence, interview preparation, and application tracking into one coherent workflow.

---

## Core Modules

- **Public Website**: Landing page, How It Works, and Career Roles Explorer (`/`, `/how-it-works`, `/explore-roles`).
- **Resume-First Onboarding**: Secure PDF/DOCX/TXT upload with magic-byte validation, editable review, target role selection, and 5-level baseline skill review.
- **Career Roles & Role Comparison**: 11+ technical career roles with normalized skill requirements and side-by-side role overlap comparison.
- **3-State Skill-Gap Analysis**: Separates **Confirmed Gaps**, **Needs More Evidence**, and **Requirement Met** with transparent central priority calculation.
- **Quiz & Assessment Center**: Practice Mode (instant feedback), Timed Assessment (authoritative server timer), Diagnostic Assessment, and Weak-Topic Practice with question-ownership and duplicate-submission validation.
- **DSA Practice Studio**: 17 core DSA topics, curated & custom problem logs, complexity notes, confidence ratings, and revision tracking (kept separate from role readiness scoring).
- **Personalized Learning Roadmap & Career Coach**: Dependency-ordered roadmap tasks connected to a single central rule-based recommendation engine.
- **Study Planner**: Weekly study hour targets, interactive 7-day calendar, session logging, and preparation streak tracking.
- **Projects & Evidence Portfolio**: Canonical evidence categories distinguishing external links, uploaded files, and self-reported work.
- **Technical Interview Prep & Application Tracker**: Categorized interview Q&A bank, mock interview tracker, STAR behavioral builder, and placement application pipeline.
- **Progress Analytics**: Real Recharts visualizations backed by persisted PostgreSQL records.

---

## Windows PowerShell Startup Commands

### 1. Start PostgreSQL
```powershell
docker compose up -d postgres
```

### 2. Configure Backend Environment
Copy `backend/.env.example` to `backend/.env` and set strong random 64-character hex values for `JWT_SECRET` and `REFRESH_TOKEN_SECRET` (rotate any previously committed development secrets).

### 3. Install, Migrate & Seed
```powershell
cd backend
npm install
npm run migrate:up
npm run seed
```

Optional development-only demo student (set `DEMO_STUDENT_EMAIL` and `DEMO_STUDENT_PASSWORD` in `backend/.env` first):
```powershell
npm run seed:demo
```

### 4. Run Backend & Frontend
```powershell
# Terminal 1 (Backend on http://localhost:5000)
cd backend
npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd frontend
npm install
npm run dev
```

---

## Testing & Verification

```powershell
# Backend unit tests
cd backend
npx jest tests/unit

# Backend full test suite (requires PostgreSQL running on port 5432)
npm test

# Frontend test suite & production build
cd frontend
npm test -- --run
npm run build
```

---

## Live Demonstration Flow

1. Open the PathPilot landing page (`/`) and explore Career Roles (`/explore-roles`).
2. Sign in with the demo student account (or register and complete Resume-First Onboarding).
3. Inspect the Student Dashboard (`/student`) showing Target Role, Readiness %, 3-State Gap summary, and Weekly Study Target.
4. Open **Skill Gap Analysis** (`/student/skill-gaps`) to inspect Confirmed Gaps vs. Needs More Evidence and priority explanations.
5. Open **Quiz Center** (`/student/assessments`), complete a quiz, and inspect topic/difficulty analytics and explanations.
6. Open **Learning Roadmap** (`/student/roadmap`) and update a skill task in the **Skill Workspace**.
7. Add an entry in **Projects & Evidence** (`/student/evidence`).
8. Review **Progress Analytics** (`/student/analytics`), **DSA Studio** (`/student/dsa`), **Interview Prep** (`/student/interview-prep`), and **Application Tracker** (`/student/applications`).
