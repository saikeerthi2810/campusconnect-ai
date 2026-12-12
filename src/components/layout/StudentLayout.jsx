import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  FileText,
  Compass,
  LifeBuoy,
  User,
  ArrowLeftRight,
  Menu,
  X,
  Bell,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { NotificationBell } from '../common/NotificationBell';
import { useApp } from '../../context/AppContext';
import { DEPARTMENT_BY_ID } from '../../data/departments';

export function StudentLayout() {
  const {
    student,
    switchRole,
    pendingStudentTransfers,
    pendingStudentInfoRequests,
  } = useApp();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const alertCount =
    pendingStudentTransfers.length + pendingStudentInfoRequests.length;

  const navItems = [
    { to: '/app/student', label: 'Home', icon: Home, end: true },
    {
      to: '/app/student/requests',
      label: 'My Requests',
      icon: FileText,
      badge: alertCount,
    },
    { to: '/app/student/support', label: 'Available Support', icon: Compass },
    { to: '/app/student/help', label: 'Help', icon: LifeBuoy },
    { to: '/app/student/profile', label: 'Profile', icon: User },
  ];

  const handleSwitchCoordinator = () => {
    switchRole('coordinator');
    navigate('/app/staff');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1522] text-[#F1F5F9]">
      <header className="sticky top-0 z-40 bg-[#0E1A2B]/90 backdrop-blur-md border-b border-[#243B55]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/app/student" className="shrink-0">
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Student navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#133840] text-[#5EEAD4] border border-[#1F5E66]'
                        : 'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#172940]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-[#2DD4BF]" />
                  <span>{item.label}</span>
                  {item.badge > 0 && (
                    <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#D98A1C] text-white text-[11px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <NotificationBell audience="student" />
            <button
              type="button"
              onClick={handleSwitchCoordinator}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#243B55] bg-[#122033] hover:bg-[#172940] hover:border-[#36567A] text-xs font-medium text-[#CBD5E1] transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#2DD4BF]" />
              <span>Coordinator View</span>
            </button>

            <Link
              to="/app/student/profile"
              className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1 rounded-full border border-[#243B55] bg-[#122033] hover:border-[#36567A] transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-[#168B8A] text-white text-xs font-semibold flex items-center justify-center">
                {student.firstName[0]}
              </span>
              <span className="text-xs font-medium text-[#E2E8F0]">
                {student.firstName}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-[10px] border border-[#243B55] text-[#F1F5F9] hover:bg-[#172940] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-[#243B55] bg-[#0E1A2B] overflow-hidden"
            >
              <div className="px-4 py-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3 py-2.5 rounded-[10px] text-sm font-medium ${
                          isActive
                            ? 'bg-[#133840] text-[#5EEAD4]'
                            : 'text-[#CBD5E1] hover:bg-[#172940]'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-[#2DD4BF]" />
                        {item.label}
                      </span>
                      {item.badge > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#D98A1C] text-white text-xs font-bold">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleSwitchCoordinator();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-sm font-medium text-[#CBD5E1] bg-[#122033] border border-[#243B55] mt-2 cursor-pointer"
                >
                  <ArrowLeftRight className="w-4 h-4 text-[#2DD4BF]" />
                  Switch to Support Coordinator Console
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Warm Handoff Notification Banner */}
      {pendingStudentTransfers.length > 0 && (
        <div className="bg-[#33250B] border-b border-[#6B4C12]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-[#FDE68A] font-medium">
              <Bell className="w-4 h-4 text-[#FBBF24] shrink-0" />
              <span>
                An alternative support team has been suggested for{' '}
                <strong>{pendingStudentTransfers[0].id}</strong> (
                {DEPARTMENT_BY_ID[pendingStudentTransfers[0].pendingTransfer.originalDepartment]?.name}{' '}
                →{' '}
                {DEPARTMENT_BY_ID[pendingStudentTransfers[0].pendingTransfer.proposedDepartment]?.name}
                ). Your approval is required.
              </span>
            </div>
            <Link
              to="/app/student/requests"
              className="px-3 py-1 rounded-lg bg-[#D98A1C] text-white text-xs font-semibold hover:bg-[#E69B2E] transition-colors"
            >
              Review Transfer
            </Link>
          </div>
        </div>
      )}

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-[#243B55] bg-[#0E1A2B]/80 py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2DD4BF]" />
            <span>
              CampusConnect AI • Private • Student-controlled • Human support always available
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/app" className="hover:text-[#F1F5F9]">
              Role Selection
            </Link>
            <Link to="/app/student/help" className="hover:text-[#F1F5F9]">
              Urgent Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
