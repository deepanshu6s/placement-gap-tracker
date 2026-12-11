import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DsaStudioPage } from '../pages/student/DsaStudioPage';
import { StudyPlannerPage } from '../pages/student/StudyPlannerPage';
import { InterviewPrepPage } from '../pages/student/InterviewPrepPage';
import { CareerCoachPage } from '../pages/student/CareerCoachPage';
import { ProgressAnalyticsPage } from '../pages/student/ProgressAnalyticsPage';
import { dsaService } from '../services/dsaService';
import { plannerService } from '../services/plannerService';
import { interviewService } from '../services/interviewService';
import { dashboardService } from '../services/dashboardService';
import { assessmentService } from '../services/assessmentService';
import { roadmapService } from '../services/roadmapService';
import { evidenceService } from '../services/evidenceService';

vi.mock('../services/dsaService', () => ({
  dsaService: { getTopics: vi.fn(), addProblem: vi.fn(), updateProblemProgress: vi.fn() },
}));
vi.mock('../services/plannerService', () => ({
  plannerService: { getOverview: vi.fn(), updateTarget: vi.fn(), createTask: vi.fn(), updateTask: vi.fn(), deleteTask: vi.fn() },
}));
vi.mock('../services/interviewService', () => ({
  interviewService: { getQuestions: vi.fn(), updateQuestionProgress: vi.fn(), getMocks: vi.fn(), createMock: vi.fn(), getStarEntries: vi.fn(), saveStarEntry: vi.fn(), deleteStarEntry: vi.fn() },
}));
vi.mock('../services/dashboardService', () => ({
  dashboardService: { getCoachInsights: vi.fn(), dismissRecommendation: vi.fn(), getReadiness: vi.fn(), getReadinessHistory: vi.fn(), getSkillGaps: vi.fn() },
}));
vi.mock('../services/assessmentService', () => ({
  assessmentService: { getHistory: vi.fn() },
}));
vi.mock('../services/roadmapService', () => ({
  roadmapService: { getRoadmap: vi.fn() },
}));
vi.mock('../services/evidenceService', () => ({
  evidenceService: { getStudentEvidence: vi.fn() },
}));

describe('Additional PathPilot Student Pages', () => {
  beforeEach(() => vi.clearAllMocks());

  it('DsaStudioPage renders topics, problems, and solved count', async () => {
    dsaService.getTopics.mockResolvedValue({
      summary: { total_topics: 17, total_problems: 2, solved_count: 1, revision_count: 0, by_difficulty: { easy: 1, medium: 0, hard: 0 } },
      topics: [
        {
          id: 't1',
          name: 'Arrays',
          description: 'Array patterns',
          difficulty: 'easy',
          learning_checklist: ['Two pointers'],
          solved_count: 1,
          problems: [{ id: 'p1', title: 'Two Sum', difficulty: 'easy', status: 'solved', needs_revision: false }],
        },
      ],
    });

    render(<MemoryRouter><DsaStudioPage /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText('DSA Practice Studio')).toBeInTheDocument());
    expect(screen.getByText('Two Sum')).toBeInTheDocument();
  });

  it('StudyPlannerPage renders weekly target, streak, and scheduled tasks', async () => {
    plannerService.getOverview.mockResolvedValue({
      weekly_hours_target: 12,
      weekly_hours_logged: 6,
      streak_days: 3,
      tasks: [
        { id: 'st1', title: 'Practice SQL Joins', subject: 'SQL', planned_date: new Date().toISOString().slice(0, 10), duration_minutes: 60, status: 'scheduled' },
      ],
      sessions: [],
      subject_distribution: [],
    });

    render(<MemoryRouter><StudyPlannerPage /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText('Study Planner & Preparation Log')).toBeInTheDocument());
    expect(screen.getByText('Practice SQL Joins')).toBeInTheDocument();
  });

  it('InterviewPrepPage renders Q&A bank, mock count, and STAR tab', async () => {
    interviewService.getQuestions.mockResolvedValue([
      { id: 'iq1', category: 'OOP', difficulty: 'easy', question_text: 'Composition vs Inheritance?', answer_guide: 'Prefer composition for flexibility.', is_bookmarked: false, is_practiced: true },
    ]);
    interviewService.getMocks.mockResolvedValue([]);
    interviewService.getStarEntries.mockResolvedValue([]);

    render(<MemoryRouter><InterviewPrepPage /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText('Technical Interview Preparation')).toBeInTheDocument());
    expect(screen.getByText('Composition vs Inheritance?')).toBeInTheDocument();
  });

  it('CareerCoachPage renders rule-based coach cards', async () => {
    dashboardService.getCoachInsights.mockResolvedValue({
      insight_source: 'rule_based_engine',
      target_role: { id: 'r1', name: 'Backend Developer' },
      cards: [{ question: 'What should I study next?', answer: 'Focus on PostgreSQL.', action_url: '/student/skills/1', action_label: 'Open PostgreSQL' }],
      recommendations: [],
    });

    render(<MemoryRouter><CareerCoachPage /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText('Career Coach')).toBeInTheDocument());
    expect(screen.getByText('Focus on PostgreSQL.')).toBeInTheDocument();
  });

  it('ProgressAnalyticsPage renders persisted readiness, quiz, DSA, and study metrics', async () => {
    dashboardService.getReadiness.mockResolvedValue({ score: 75 });
    dashboardService.getReadinessHistory.mockResolvedValue([]);
    dashboardService.getSkillGaps.mockResolvedValue([]);
    assessmentService.getHistory.mockResolvedValue([{ id: 'a1', skill_score: 80 }]);
    dsaService.getTopics.mockResolvedValue({ summary: { solved_count: 5, by_difficulty: { easy: 3, medium: 2, hard: 0 }, revision_count: 1 } });
    plannerService.getOverview.mockResolvedValue({ weekly_hours_logged: 8.5, subject_distribution: [] });
    roadmapService.getRoadmap.mockResolvedValue({ target_role: { name: 'Software Engineer' }, metrics: { skills_meeting_target: 3, tasks_completed: 4, tasks_in_progress: 1 } });
    evidenceService.getStudentEvidence.mockResolvedValue([{ id: 'e1' }]);

    render(<MemoryRouter><ProgressAnalyticsPage /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText('Progress Analytics')).toBeInTheDocument());
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
  });
});
