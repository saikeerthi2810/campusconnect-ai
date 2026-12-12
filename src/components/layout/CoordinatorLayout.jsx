import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  GitPullRequest,
  Building2,
  CalendarClock,
  History,
  BarChart3,
  Settings,
  ArrowLeftRight,
  RotateCcw,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { NotificationBell } from '../common/NotificationBell';
import { Badge } from '../ui/Primitives';
import { useApp } from '../../context/AppContext';

export function CoordinatorLayout() {
  const { requests, switchRole, resetAllDemoData } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const awaitingCount = requests.filter(
    (r) => r.status === 'Request submitted' || r.status === 'Coordinator reviewed'
  ).length;

  const navItems = [
    { to: '/app/staff', label: 'Overview', icon: LayoutDashboard, end: true },
    {
      to: '/app/staff/requests',
      label: 'Incoming Requests',
      icon: Inbox,
      badge: awaitingCount,
    },
    {
      to: '/app/staff/referrals',
      label: 'Referral Management',
      icon: GitPullRequest,
    },
    { to: '/app/staff/departments', label: 'Departments', icon: Building2 },
    {
      to: '/app/staff/availability',
      label: 'Appointment Availability',
      icon: CalendarClock,
    },
    { to: '/app/staff/handoffs', label: 'Handoff History', icon: History },
    { to: '/app/staff/analytics', label: 'Routing Analytics', icon: BarChart3 },
    { to: '/app/staff/settings', label: 'Settings', icon: Settings },
  ];

  const handleSwitchStudent = () => {
    switchRole('student');
    navigate('/app/student');
  };

  return (
    <div className="min-h-screen flex bg-[#0B1522] text-[#F1F5F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0E1A2B] text-white border-r border-[#243B55]">
        <div className="h-16 px-5 flex items-center border-b border-[#243B55]">
          <Link to="/app/staff">
            <BrandLogo size="sm" />
          </Link>
        </div>

        <div className="px-4 py-3 border-b border-[#243B55]">
          <div className="px-2.5 py-1.5 rounded-lg bg-[#122033] border border-[#243B55] text-[11px] font-semibold tracking-wide uppercase text-[#5EEAD4] flex items-center justify-between">
            <span>Support Console</span>
            <span className="w-2 h-2 rounded-full bg-[#34D399]" />
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Coordinator sidebar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-[11px] text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#133840] text-[#5EEAD4] border border-[#1F5E66]'
                      : 'text-[#94A3B8] hover:text-white hover:bg-[#172940]'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#1E3A5F] text-[#E2E8F0] text-[11px] font-semibold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#243B55] space-y-2">
          <button
            type="button"
            onClick={handleSwitchStudent}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[10px] bg-[#172940] hover:bg-[#1E3552] border border-[#2C4666] text-xs font-medium text-[#E2E8F0] transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#2DD4BF]" />
            Switch to Student Portal
          </button>
          <button
            type="button"
            onClick={resetAllDemoData}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[10px] border border-[#243B55] hover:bg-[#172940] text-xs font-medium text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#0E1A2B] border-r border-[#243B55] text-white flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#243B55]">
              <BrandLogo size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-[#94A3B8] hover:bg-[#172940] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-[11px] text-sm font-medium ${
                        isActive
                          ? 'bg-[#133840] text-[#5EEAD4]'
                          : 'text-[#94A3B8] hover:bg-[#172940]'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#1E3A5F] text-xs">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#243B55] space-y-2">
              <button
                type="button"
                onClick={handleSwitchStudent}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[10px] bg-[#172940] border border-[#2C4666] text-xs font-medium text-white cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#2DD4BF]" />
                Student Portal
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#0E1A2B]/90 backdrop-blur-md border-b border-[#243B55] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-[10px] border border-[#243B55] text-[#F1F5F9] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold text-[#F1F5F9]">
                University Support Console
              </span>
              <Badge variant="demo">DEMO DATA – SIMULATED</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell audience="coordinator" />
            <button
              type="button"
              onClick={handleSwitchStudent}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#243B55] bg-[#122033] hover:bg-[#172940] text-xs font-medium text-[#E2E8F0] transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#2DD4BF]" />
              <span className="hidden sm:inline">Switch to Student View</span>
              <span className="sm:hidden">Student</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-[#133840] border border-[#1F5E66]">
              <span className="w-2 h-2 rounded-full bg-[#34D399]" />
              <span className="text-xs font-medium text-[#5EEAD4]">
                Coordinator Demo
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
