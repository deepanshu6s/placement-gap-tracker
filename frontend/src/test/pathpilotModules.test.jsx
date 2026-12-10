import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SkillGapsPage } from '../pages/student/SkillGapsPage';
import { QuizCenterPage } from '../pages/student/QuizCenterPage';
import { ApplicationTrackerPage } from '../pages/student/ApplicationTrackerPage';
import { dashboardService } from '../services/dashboardService';
import { assessmentService } from '../services/assessmentService';
import { applicationService } from '../services/applicationService';

vi.mock('../services/dashboardService', () => ({
  dashboardService: {
    getSkillGaps: vi.fn(),
    getReadiness: vi.fn(),
    recomputeGaps: vi.fn(),
  },
}));

vi.mock('../services/assessmentService', () => ({
  assessmentService: {
    getTopics: vi.fn(),
    getHistory: vi.fn(),
  },
}));

vi.mock('../services/applicationService', () => ({
  applicationService: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('PathPilot Student Modules', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('SkillGapsPage renders 3-state gap classification and priority reasons', async () => {
    dashboardService.getReadiness.mockResolvedValue({
      score: 64,
      assessedSkillsCount: 1,
      totalSkillsCount: 2,
    });
    dashboardService.getSkillGaps.mockResolvedValue([
      {
        skill_id: 's-1',
        skill_name: 'SQL & Relational Databases',
        skill_category: 'technical',
        required_level: 80,
        current_score: 45,
        is_assessed: true,
        skill_state: 'confirmed_gap',
        priority_tier: 'critical',
        priority_reason: 'Role weight 5/5 • verified score 45% is 35% below 80% target',
      },
      {
        skill_id: 's-2',
        skill_name: 'Docker & Containers',
        skill_category: 'technical',
        required_level: 70,
        current_score: 0,
        is_assessed: false,
        skill_state: 'needs_more_evidence',
        priority_tier: 'medium',
        priority_reason: 'Role weight 3/5 • no diagnostic quiz or evidence yet',
      },
    ]);

    render(
      <MemoryRouter>
        <SkillGapsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('SQL & Relational Databases')).toBeInTheDocument();
    });
    expect(screen.getByText('Docker & Containers')).toBeInTheDocument();
    expect(screen.getByText(/64%/)).toBeInTheDocument();
  });

  it('QuizCenterPage renders 4 quiz modes and available topics', async () => {
    assessmentService.getTopics.mockResolvedValue([
      {
        id: 's-1',
        name: 'PostgreSQL',
        category: 'technical',
        description: 'Indexes, transactions, and queries',
        question_count: 8,
        best_score: 80,
      },
    ]);
    assessmentService.getHistory.mockResolvedValue([]);

    render(
      <MemoryRouter>
        <QuizCenterPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Quiz & Assessment Center')).toBeInTheDocument();
    });
    expect(screen.getByText('Practice Mode')).toBeInTheDocument();
    expect(screen.getByText('Timed Assessment')).toBeInTheDocument();
    expect(screen.getByText('Diagnostic Assessment')).toBeInTheDocument();
    expect(screen.getByText('Weak Topic Practice')).toBeInTheDocument();
    expect(screen.getByText('PostgreSQL')).toBeInTheDocument();
  });

  it('ApplicationTrackerPage renders tracked applications and stage pipeline', async () => {
    applicationService.list.mockResolvedValue({
      items: [
        {
          id: 'app-1',
          company_name: 'Acme Systems',
          role_title: 'Backend Intern',
          stage: 'technical_interview',
          interview_date: '2026-12-20',
          next_action: 'Revise SQL indexing',
        },
      ],
      stage_counts: { technical_interview: 1 },
    });

    render(
      <MemoryRouter>
        <ApplicationTrackerPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Acme Systems')).toBeInTheDocument();
    });
    expect(screen.getByText('Backend Intern')).toBeInTheDocument();
    expect(screen.getByText('Revise SQL indexing')).toBeInTheDocument();
  });
});
