import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Target,
  ClipboardCheck,
  Code2,
  Map,
  CalendarDays,
  FolderGit2,
  MessageSquareCode,
  Send,
  BarChart3,
  Sparkles,
  UserCircle,
  Settings,
  Compass,
  X,
} from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/student/roles', label: 'My Career & Roles', icon: Briefcase },
      { to: '/student/skill-gaps', label: 'Skill Gap Analysis', icon: Target },
    ],
  },
  {
    label: 'Learn & Practice',
    items: [
      { to: '/student/assessments', label: 'Quiz Center', icon: ClipboardCheck },
      { to: '/student/dsa', label: 'DSA Practice', icon: Code2 },
      { to: '/student/roadmap', label: 'Learning Roadmap', icon: Map },
      { to: '/student/planner', label: 'Study Planner', icon: CalendarDays },
    ],
  },
  {
    label: 'Portfolio & Hiring',
    items: [
      { to: '/student/evidence', label: 'Projects & Evidence', icon: FolderGit2 },
      { to: '/student/interview-prep', label: 'Interview Prep', icon: MessageSquareCode },
      { to: '/student/applications', label: 'Application Tracker', icon: Send },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/student/analytics', label: 'Progress Analytics', icon: BarChart3 },
      { to: '/student/coach', label: 'Career Coach', icon: Sparkles },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/student/profile', label: 'My Profile', icon: UserCircle },
      { to: '/student/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const Sidebar = () => {
  const isSidebarOpen = useUiStore((s) => s.isSidebarOpen);
  const closeSidebar = useUiStore((s) => s.closeSidebar);

  const navContent = (
    <div className="flex flex-col h-full bg-[#101828] text-slate-200 select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-slate-800/80 flex-shrink-0">
        <Link
          to="/student"
          onClick={closeSidebar}
          className="flex items-center gap-2.5 text-white font-bold text-lg tracking-tight"
        >
          <span className="w-8 h-8 rounded-lg bg-[#6658E8] flex items-center justify-center shadow-sm">
            <Compass size={18} className="text-white" aria-hidden="true" />
          </span>
          <span>PathPilot</span>
        </Link>
        <button
          type="button"
          onClick={closeSidebar}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X size={18} />
        </button>
      </div>

      {/* Scrollable grouped navigation */}
      <nav aria-label="Student navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={closeSidebar}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#6658E8] text-white shadow-sm'
                            : 'text-slate-300 hover:bg-[#1D2939] hover:text-white'
                        }`
                      }
                    >
                      <Icon size={17} className="flex-shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom tagline */}
      <div className="p-4 border-t border-slate-800/80 text-xs text-slate-400 flex-shrink-0">
        <p className="font-medium text-slate-300">PathPilot Student</p>
        <p className="mt-0.5 text-[11px]">Know your gaps. Build your path.</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:flex-shrink-0 border-r border-slate-800">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile / Tablet drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101828]/60 backdrop-blur-sm"
            onClick={closeSidebar}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-elevated">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
