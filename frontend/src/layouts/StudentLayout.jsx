import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';
import { ToastContainer } from '../components/ui/ToastContainer';

export const StudentLayout = () => {
  return (
    <div className="min-h-screen flex bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};

export default StudentLayout;
