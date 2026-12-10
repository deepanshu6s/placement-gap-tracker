import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { AuthLayout } from '../layouts/AuthLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { StudentLayout } from '../layouts/StudentLayout';
import { DashboardPage as StudentDashboard } from '../pages/student/DashboardPage';
import { ProtectedRoute } from './ProtectedRoute';
import { ProfileSetupPage } from '../pages/student/ProfileSetupPage';
import { RolesCataloguePage } from '../pages/student/RolesCataloguePage';
import { AssessmentPage } from '../pages/student/AssessmentPage';
import { PreparationPage } from '../pages/student/PreparationPage';
import { SkillBaselinePage } from '../pages/student/SkillBaselinePage';
import { SkillDetailPage } from '../pages/student/SkillDetailPage';
import { RoadmapPage } from '../pages/student/RoadmapPage';
import { EvidencePortfolioPage } from '../pages/student/EvidencePortfolioPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    path: '/student',
    element: <ProtectedRoute><StudentLayout /></ProtectedRoute>,
    children: [
      {
        index: true,
        element: <StudentDashboard />,
      },
      {
        path: 'profile-setup',
        element: <ProfileSetupPage />,
      },
      {
        path: 'roles',
        element: <RolesCataloguePage />,
      },
      {
        path: 'skill-baseline',
        element: <SkillBaselinePage />,
      },
      {
        path: 'skills/:skillId',
        element: <SkillDetailPage />,
      },
      {
        path: 'roadmap',
        element: <RoadmapPage />,
      },
      {
        path: 'evidence',
        element: <EvidencePortfolioPage />,
      },
      {
        path: 'assessments/:skillId',
        element: <AssessmentPage />,
      },
      {
        path: 'preparation',
        element: <PreparationPage />,
      },
      {
        path: '*',
        element: <StudentDashboard />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default router;
