import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const PublicFooter = () => (
  <footer className="bg-[#101828] text-slate-300 border-t border-slate-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Link to="/" className="flex items-center gap-2.5 text-white font-bold text-lg">
            <span className="w-8 h-8 rounded-lg bg-[#6658E8] flex items-center justify-center">
              <Compass size={18} className="text-white" aria-hidden="true" />
            </span>
            <span>PathPilot</span>
          </Link>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Know your gaps. Build your path. Get placement-ready. A student-first placement preparation
            platform connecting resume analysis, diagnostic quizzes, skill-gap intelligence, roadmaps, and evidence portfolios.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
            <li><Link to="/explore-roles" className="hover:text-white">Career Roles Explorer</Link></li>
            <li><Link to="/register" className="hover:text-white">Create Student Account</Link></li>
            <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Modules</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>3-State Skill Gap Analysis</li>
            <li>Timed &amp; Practice Quiz Center</li>
            <li>DSA Practice Studio</li>
            <li>Interview &amp; STAR Builder</li>
          </ul>
        </div>
      </div>

      <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} PathPilot. Built for undergraduate placement readiness.</p>
        <p>Transparent rule-based diagnostics &amp; evidence-backed tracking.</p>
      </div>
    </div>
  </footer>
);

export default PublicFooter;
