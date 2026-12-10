import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Bell, LogOut, User, Settings, ChevronRight, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { authService } from '../../services/authService';

const ROUTE_LABELS = {
  student: 'Overview',
  roles: 'Career Roles',
  'roles/compare': 'Compare Roles',
  'skill-gaps': 'Skill Gap Analysis',
  skills: 'Skill Detail',
  assessments: 'Quiz Center',
  dsa: 'DSA Practice',
  roadmap: 'Learning Roadmap',
  planner: 'Study Planner',
  evidence: 'Projects & Evidence',
  'interview-prep': 'Interview Prep',
  applications: 'Application Tracker',
  analytics: 'Progress Analytics',
  coach: 'Career Coach',
  profile: 'My Profile',
  'profile-setup': 'Onboarding',
  'skill-baseline': 'Skill Baseline',
  settings: 'Settings',
  preparation: 'Study Log',
};

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const segments = location.pathname.split('/').filter(Boolean);
  const currentKey = segments[1] || 'student';
  const currentLabel = ROUTE_LABELS[currentKey] || 'Workspace';

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // clear local auth regardless
    } finally {
      clearAuth();
      navigate('/login', { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[var(--surface-card)]/95 backdrop-blur border-b border-[var(--border-primary)] px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: mobile menu + breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
        >
          <Menu size={20} />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm truncate">
          <Link
            to="/student"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium hidden sm:inline"
          >
            PathPilot
          </Link>
          <ChevronRight size={14} className="text-[var(--text-muted)] hidden sm:inline flex-shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[var(--text-primary)] truncate">{currentLabel}</span>
        </nav>
      </div>

      {/* Right: theme toggle, notifications, user menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setMenuOpen(false);
            }}
            aria-label="Toggle notifications"
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] relative"
          >
            <Bell size={18} />
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-card)] shadow-elevated p-4 z-40">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Preparation Reminders
              </p>
              <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                <li className="p-2 rounded-lg bg-[var(--surface-subtle)]">
                  Complete diagnostic quizzes for unassessed target-role skills to unlock accurate gap insights.
                </li>
                <li className="p-2 rounded-lg bg-[var(--surface-subtle)]">
                  Log your study sessions in the Study Planner to maintain your weekly streak.
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* User profile menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setMenuOpen((o) => !o);
              setNotifOpen(false);
            }}
            aria-label="Open user menu"
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <span className="w-7 h-7 rounded-full bg-[#6658E8] text-white text-xs font-bold flex items-center justify-center">
              {(user?.email?.[0] || 'S').toUpperCase()}
            </span>
            <span className="hidden md:block text-xs font-medium text-[var(--text-primary)] max-w-[140px] truncate">
              {user?.email || 'Student'}
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-card)] shadow-elevated py-1.5 z-40">
              <div className="px-3.5 py-2 border-b border-[var(--border-primary)]">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user?.email}</p>
                <p className="text-[11px] text-[var(--text-muted)]">Student Account</p>
              </div>
              <Link
                to="/student/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                <User size={15} /> My Profile
              </Link>
              <Link
                to="/student/settings"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
              >
                <Settings size={15} /> Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#E5484D] hover:bg-[#E5484D]/10 text-left"
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
