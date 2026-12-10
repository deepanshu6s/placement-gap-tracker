import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App Root Component - PathPilot Landing Page Test', () => {
  it('renders PathPilot landing page with hero headline and core sections', () => {
    render(<App />);

    expect(screen.getAllByText(/Know your gaps\./i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Build your path\./i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Get placement-ready\./i).length).toBeGreaterThan(0);
    expect(screen.getByText(/A connected preparation loop from resume to offer/i)).toBeInTheDocument();
    expect(screen.getByText(/Explore real technical career pathways/i)).toBeInTheDocument();
  });
});
