import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Compass, Menu, X, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../ui/Button';

export const PublicHeader = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E5E9F2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 text-[#101828] font-bold text-lg tracking-tight">
          <span className="w-8 h-8 rounded-lg bg-[#6658E8] flex items-center justify-center shadow-sm">
            <Compass size={18} className="text-white" aria-hidden="true" />
          </span>
          <span>PathPilot</span>
        </Link>

        <nav aria-label="Public navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
          <NavLink
            to="/how-it-works"
            className={({ isActive }) =>
              isActive ? 'text-[#6658E8] font-semibold' : 'text-[#475467] hover:text-[#101828]'
            }
          >
            How It Works
          </NavLink>
          <NavLink
            to="/explore-roles"
            className={({ isActive }) =>
              isActive ? 'text-[#6658E8] font-semibold' : 'text-[#475467] hover:text-[#101828]'
            }
          >
            Career Roles
          </NavLink>
          <a href="/#features" className="text-[#475467] hover:text-[#101828]">
            Features
          </a>
          <a href="/#faq" className="text-[#475467] hover:text-[#101828]">
            FAQ
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/student">
              <Button size="sm" icon={ArrowRight}>
                Open Workspace
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm" icon={ArrowRight}>
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-lg text-[#475467] hover:bg-[#F5F7FC]"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E9F2] bg-white px-4 py-4 space-y-3">
          <Link to="/how-it-works" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#172033]">
            How It Works
          </Link>
          <Link to="/explore-roles" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#172033]">
            Career Roles
          </Link>
          <div className="pt-2 border-t border-[#E5E9F2] flex flex-col gap-2">
            {isAuthenticated ? (
              <Link to="/student" onClick={() => setMobileOpen(false)}>
                <Button className="w-full">Open Workspace</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">Sign In</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Get Started Free</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicHeader;
