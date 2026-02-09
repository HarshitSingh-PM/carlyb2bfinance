'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Zap,
  LayoutDashboard,
  Car,
  FileText,
  MessageSquare,
  Wallet,
  LogOut,
  Bell,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { UserRole } from '@/lib/types';

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const navByRole: Record<UserRole, NavItem[]> = {
  dealership: [
    { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Inventory', href: '/dashboard/inventory', icon: <Car size={20} /> },
    { label: 'Applications', href: '/dashboard/applications', icon: <FileText size={20} /> },
    { label: 'Messages', href: '/dashboard/messages', icon: <MessageSquare size={20} /> },
    { label: 'Wallet', href: '/dashboard/wallet', icon: <Wallet size={20} /> },
  ],
  sponsor: [
    { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Applications', href: '/dashboard/applications', icon: <FileText size={20} /> },
    { label: 'Messages', href: '/dashboard/messages', icon: <MessageSquare size={20} /> },
  ],
  bank: [
    { label: 'Dashboard', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Applications', href: '/dashboard/applications', icon: <FileText size={20} /> },
    { label: 'Messages', href: '/dashboard/messages', icon: <MessageSquare size={20} /> },
  ],
};

const roleBadgeColors: Record<UserRole, string> = {
  dealership: 'bg-blue-100 text-blue-700',
  sponsor: 'bg-purple-100 text-purple-700',
  bank: 'bg-emerald-100 text-emerald-700',
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, setCurrentUser } = useApp();
  const currentUser = state.currentUser;

  if (!currentUser) return null;

  const navItems = navByRole[currentUser.role] || [];
  const unreadCount = state.notifications?.filter((n: any) => !n.read).length || 0;

  const handleSwitchRole = () => {
    setCurrentUser(null);
    router.push('/');
  };

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[280px] flex-col border-r border-slate-200 bg-white">
      {/* Brand Logo */}
      <div className="relative bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <Zap size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Carly Finance</h1>
            <p className="text-xs text-brand-200">Auto Financing Platform</p>
          </div>
        </div>

        {/* Notification Bell */}
        <button className="absolute right-5 top-1/2 -translate-y-1/2 rounded-lg p-2 transition-colors hover:bg-white/10">
          <Bell size={20} className="text-white/80" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-lg">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* User Info */}
      <div className="border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-xl">
            {currentUser.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{currentUser.name}</p>
            <p className="truncate text-xs text-slate-500">{currentUser.company}</p>
          </div>
        </div>
        <div className="mt-3">
          <span
            className={cn(
              'inline-block rounded-full px-3 py-0.5 text-xs font-medium capitalize',
              roleBadgeColors[currentUser.role]
            )}
          >
            {currentUser.role}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Navigation
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-brand-50 text-brand-600 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                      isActive ? 'bg-brand-100' : 'bg-transparent'
                    )}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Switch Role Button */}
      <div className="border-t border-slate-100 px-3 py-4">
        <button
          onClick={handleSwitchRole}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 transition-all duration-200 hover:bg-red-50 hover:text-red-600"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg">
            <LogOut size={20} />
          </span>
          Switch Role
        </button>
      </div>
    </aside>
  );
}
