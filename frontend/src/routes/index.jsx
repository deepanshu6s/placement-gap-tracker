import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { HowItWorksPage } from '../pages/HowItWorksPage';
import { ExploreRolesPage } from '../pages/ExploreRolesPage';
import { AuthLayout } from '../layouts/AuthLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { StudentLayout } from '../layouts/StudentLayout';
import { DashboardPage as StudentDashboard } from '../pages/student/DashboardPage';
import { ProtectedRoute } from './ProtectedRoute';
import { ProfileSetupPage } from '../pages/student/ProfileSetupPage';
import { RolesCataloguePage } from '../pages/student/RolesCataloguePage';
import { RoleComparisonPage } from '../pages/student/RoleComparisonPage';
import { SkillGapsPage } from '../pages/student/SkillGapsPage';
import { AssessmentPage } from '../pages/student/AssessmentPage';
import { QuizCenterPage } from '../pages/student/QuizCenterPage';
import { PreparationPage } from '../pages/student/PreparationPage';
import { DsaStudioPage } from '../pages/student/DsaStudioPage';
import { StudyPlannerPage } from '../pages/student/StudyPlannerPage';
import { InterviewPrepPage } from '../pages/student/InterviewPrepPage';
import { ApplicationTrackerPage } from '../pages/student/ApplicationTrackerPage';
import { ProgressAnalyticsPage } from '../pages/student/ProgressAnalyticsPage';
import { ProfilePage } from '../pages/student/ProfilePage';
import { SettingsPage } from '../pages/student/SettingsPage';
import { SkillBaselinePage } from '../pages/student/SkillBaselinePage';
import { SkillDetailPage } from '../pages/student/SkillDetailPage';
import { RoadmapPage } from '../pages/student/RoadmapPage';
import { CareerCoachPage } from '../pages/student/CareerCoachPage';
import { EvidencePortfolioPage } from '../pages/student/EvidencePortfolioPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/how-it-works',
    element: <HowItWorksPage />,
  },
  {
    path: '/explore-roles',
    element: <ExploreRolesPage />,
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
        path: 'roles/compare',
        element: <RoleComparisonPage />,
      },
      {
        path: 'skill-gaps',
        element: <SkillGapsPage />,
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
        path: 'coach',
        element: <CareerCoachPage />,
      },
      {
        path: 'evidence',
        element: <EvidencePortfolioPage />,
      },
      {
        path: 'assessments',
        element: <QuizCenterPage />,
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
        path: 'dsa',
        element: <DsaStudioPage />,
      },
      {
        path: 'planner',
        element: <StudyPlannerPage />,
      },
      {
        path: 'interview-prep',
        element: <InterviewPrepPage />,
      },
      {
        path: 'applications',
        element: <ApplicationTrackerPage />,
      },
      {
        path: 'analytics',
        element: <ProgressAnalyticsPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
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
