import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  CalendarCheck2,
  CalendarDays,
  BarChart3,
  Users,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export const AdminLayout: React.FC = () => {
  const { user, isAdmin, isPropertyOwner, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="p-10 text-center text-sm text-[#5B6963]">Loading Host Portal...</div>;
  }

  if (!user || !isPropertyOwner) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
          Host & Admin Portal
        </h1>
        <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
          Sign in with a Property Owner or Admin account to manage listings, bookings, pricing, and
          analytics.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            to="/auth?redirect=%2Fadmin"
            className="flex h-12 items-center justify-center rounded-xl bg-[#D4653E] text-sm font-semibold text-white"
          >
            Sign In
          </Link>
          <Link
            to="/list-property"
            className="flex h-12 items-center justify-center rounded-xl border border-[#E5DFD4] text-sm font-semibold dark:border-[#2E493E]"
          >
            List a Property First
          </Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { to: '/admin/properties', label: 'Properties', icon: Building2 },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck2 },
    { to: '/admin/calendar', label: 'Calendar', icon: CalendarDays },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    ...(isAdmin ? [{ to: '/admin/users', label: 'Users', icon: Users }] : []),
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const isActive = (to: string, exact?: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 md:px-6 md:py-8">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
        {/* Horizontal Tabs (mobile) / Sidebar (desktop) */}
        <aside className="lg:w-56 lg:shrink-0">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = isActive(tab.to, tab.exact);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`flex min-h-[42px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#1A3B30] text-[#FCFBF8] dark:bg-[#D4653E]'
                      : 'border border-[#E5DFD4] bg-white text-[#4B5A54] hover:bg-[#F4F0E8] lg:border-transparent lg:bg-transparent dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#B4C2BC]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
