'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, ShoppingBasket, CreditCard, PlusCircle, Package, Sprout, Users, Layers,
  ReceiptText, UserRound, LogOut, Menu, X, Home, ChevronLeft, ChevronRight, ShieldAlert, BarChart3,
} from 'lucide-react';
import { Logo } from './Logo';
import { SmartImage } from './SmartImage';
import { useAuth } from './AuthProvider';
import { PageLoader } from './ui';
import { dashboardPath } from '@/lib/utils';
import { ROLE_LABEL } from '@/lib/constants';

const MENUS = {
  user: [
    { href: '/dashboard/user', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/user/orders', label: 'My Orders', icon: ShoppingBasket },
    { href: '/dashboard/user/payments', label: 'Payment History', icon: CreditCard },
  ],
  operator: [
    { href: '/dashboard/operator', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/operator/add-batch', label: 'Add Batch', icon: PlusCircle },
    { href: '/dashboard/operator/my-batches', label: 'My Batches', icon: Package },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: BarChart3 },
    { href: '/dashboard/admin/crops', label: 'Manage Crops', icon: Sprout },
    { href: '/dashboard/admin/users', label: 'Manage Users', icon: Users },
    { href: '/dashboard/admin/batches', label: 'All Batches', icon: Layers },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: ReceiptText },
  ],
};

const TITLES = [
  ['/dashboard/profile', 'My Profile'],
  ['/dashboard/user/orders', 'My Orders'],
  ['/dashboard/user/payments', 'Payment History'],
  ['/dashboard/user', 'Buyer Overview'],
  ['/dashboard/operator/add-batch', 'Add Harvest Batch'],
  ['/dashboard/operator/my-batches', 'My Batches'],
  ['/dashboard/operator', 'Operator Overview'],
  ['/dashboard/admin/crops', 'Manage Crops'],
  ['/dashboard/admin/users', 'Manage Users'],
  ['/dashboard/admin/batches', 'All Batches'],
  ['/dashboard/admin/transactions', 'Transactions'],
  ['/dashboard/admin', 'Admin Analytics'],
];

export const DashboardShell = ({ children }) => {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    if (pathname === '/dashboard') {
      router.replace(dashboardPath(user.role));
      return;
    }
    const required = pathname.startsWith('/dashboard/admin')
      ? 'admin'
      : pathname.startsWith('/dashboard/operator')
        ? 'operator'
        : pathname.startsWith('/dashboard/user')
          ? 'user'
          : null;
    if (required && user.role !== required) router.replace(dashboardPath(user.role));
  }, [loading, user, pathname, router]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, pathname, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (loading || !user) return <PageLoader label="Checking your session..." />;

  const required = pathname.startsWith('/dashboard/admin')
    ? 'admin'
    : pathname.startsWith('/dashboard/operator')
      ? 'operator'
      : pathname.startsWith('/dashboard/user')
        ? 'user'
        : null;
  if (required && user.role !== required) return <PageLoader label="Redirecting to your dashboard..." />;

  const menu = MENUS[user.role] || [];
  const pageTitle = TITLES.find(([p]) => pathname === p || pathname.startsWith(`${p}/`))?.[1] || 'Dashboard';

  const SidebarContent = ({ onNavigate } = {}) => (
    <div className="flex h-full flex-col bg-forest-dark text-white">
      <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-4">
        <Logo dark compact={collapsed} />
        <button
          type="button"
          className="hidden h-8 w-8 place-items-center rounded-lg bg-white/10 text-white/80 hover:bg-white/20 lg:grid"
          onClick={() => setCollapsed((v) => !v)}
          aria-label="Collapse sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-white lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className={`px-4 py-4 ${collapsed ? 'hidden' : ''}`}>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
          {ROLE_LABEL[user.role]} workspace
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {menu.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard/' + user.role && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={item.label}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active ? 'bg-clay text-white shadow' : 'text-white/70 hover:bg-white/10 hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          href="/dashboard/profile"
          onClick={onNavigate}
          title="Profile"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white ${collapsed ? 'justify-center' : ''}`}
        >
          <UserRound className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Profile</span>}
        </Link>
        <Link
          href="/"
          title="Back to Home"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white ${collapsed ? 'justify-center' : ''}`}
        >
          <Home className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Back to Home</span>}
        </Link>
        <button
          type="button"
          onClick={logout}
          title="Logout"
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/15 ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-forest-dark/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[276px]">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className={`flex min-w-0 flex-1 flex-col transition-all duration-200 ${collapsed ? 'lg:pl-[76px]' : 'lg:pl-[264px]'}`}>
        <header className="sticky top-0 z-30 border-b border-line bg-cream/90 backdrop-blur-md">
          <div className="flex h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-paper text-forest lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-clay">Dashboard</p>
                <h2 className="font-display text-lg font-semibold leading-tight text-forest sm:text-xl">{pageTitle}</h2>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link href="/" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-forest hover:bg-sand sm:inline-flex">
                <Home className="mr-1.5 h-4 w-4" /> Home
              </Link>
              <div className="flex items-center gap-2.5 rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-3 shadow-sm">
                <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-forest text-xs font-bold text-white">
                  {user.image ? (
                    <SmartImage src={user.image} alt={user.name} className="h-8 w-8 rounded-full" iconClass="h-4 w-4" />
                  ) : (
                    (user.name || 'U').charAt(0).toUpperCase()
                  )}
                </span>
                <div className="leading-tight">
                  <p className="max-w-[120px] truncate text-xs font-bold text-ink">{user.name}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-clay">{ROLE_LABEL[user.role]}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {user.role === 'operator' && !user.isVerified && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 sm:px-6 lg:px-8">
            <p className="flex items-start gap-2 text-sm font-medium text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Your account is waiting for admin verification. You can create batches after you are verified.
            </p>
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
};
