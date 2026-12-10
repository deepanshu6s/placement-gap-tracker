import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FC]">
      <header className="h-16 px-4 sm:px-8 flex items-center justify-between border-b border-[#E5E9F2] bg-white">
        <Link to="/" className="flex items-center gap-2.5 text-[#101828] font-bold text-lg tracking-tight">
          <span className="w-8 h-8 rounded-lg bg-[#6658E8] flex items-center justify-center">
            <Compass size={18} className="text-white" aria-hidden="true" />
          </span>
          <span>PathPilot</span>
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link to="/explore-roles" className="text-[#475467] hover:text-[#101828]">
            Explore Roles
          </Link>
          <Link to="/how-it-works" className="text-[#475467] hover:text-[#101828] hidden sm:inline">
            How It Works
          </Link>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
