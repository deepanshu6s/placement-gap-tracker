import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EvidencePortfolioPage } from '../pages/student/EvidencePortfolioPage';
import { evidenceService } from '../services/evidenceService';
import { skillService } from '../services/skillService';

vi.mock('../services/evidenceService', () => ({
  evidenceService: {
    getStudentEvidence: vi.fn(),
    submitEvidence: vi.fn(),
    updateEvidence: vi.fn(),
    deleteEvidence: vi.fn(),
  },
}));

vi.mock('../services/skillService', () => ({
  skillService: {
    getAllSkills: vi.fn(),
    getSkillDetail: vi.fn(),
  },
}));

describe('EvidencePortfolioPage Component', () => {
  it('renders student evidence portfolio, stats, and displays submissions with source badges', async () => {
    evidenceService.getStudentEvidence.mockResolvedValue([
      {
        id: 'ev-1',
        student_id: 'st-1',
        skill_id: 'sk-1',
        skill_name: 'SQL & Relational Databases',
        title: 'Ecommerce Schema Migration & Indexing',
        evidence_type: 'github_repo',
        url: 'https://github.com/student/ecommerce-db',
        description: 'PostgreSQL schema with 3NF normalization and index optimization.',
        source_kind: 'external_link',
        created_at: '2026-10-10T00:00:00.000Z',
      },
      {
        id: 'ev-2',
        student_id: 'st-1',
        skill_id: 'sk-2',
        skill_name: 'Data Structures & Algorithms',
        title: 'Graph Algorithms Summary',
        evidence_type: 'written_work',
        url: null,
        description: 'Implemented BFS, DFS, and Dijkstra with complexity proofs.',
        source_kind: 'self_reported',
        created_at: '2026-10-12T00:00:00.000Z',
      },
    ]);

    skillService.getAllSkills.mockResolvedValue([
      { id: 'sk-1', name: 'SQL & Relational Databases', category: 'technical' },
      { id: 'sk-2', name: 'Data Structures & Algorithms', category: 'technical' },
    ]);

    render(
      <MemoryRouter>
        <EvidencePortfolioPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Evidence Portfolio')).toBeInTheDocument();
    });

    expect(screen.getByText('Total Evidence Items')).toBeInTheDocument();
    expect(screen.getByText('Externally Linked')).toBeInTheDocument();
    expect(screen.getByText('Skills Supported')).toBeInTheDocument();
    expect(screen.getByText('Ecommerce Schema Migration & Indexing')).toBeInTheDocument();
    expect(screen.getByText('Graph Algorithms Summary')).toBeInTheDocument();
  });
});
