'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, LayoutDashboard, LogOut, Menu, X, UserRound } from 'lucide-react';
import { Logo } from './Logo';
import { SmartImage } from './SmartImage';
import { useAuth } from './AuthProvider';
import { dashboardPath, STATUS_STYLES } from '@/lib/utils';
import { ROLE_LABEL } from '@/lib/constants';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/batches', label: 'Harvest Batches' },
  { href: '/ai', label: 'AI Assistant' },
  { href: '/about', label: 'About' },
];

const RoleBadge = ({ role }) => (
  <span className={`badge ${role === 'admin' ? 'bg-clay/15 text-clay-dark' : role === 'operator' ? 'bg-forest/10 text-forest' : 'bg-sky-100 text-sky-800'}`}>
    {ROLE_LABEL[role] || 'User'}
  </span>
);

export const Navbar = () => {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive(l.href) ? 'bg-forest text-white shadow-sm' : 'text-ink/80 hover:bg-sand hover:text-forest'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {loading ? (
            <div className="skeleton h-10 w-28 rounded-full" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-3 shadow-sm transition hover:border-forest/30"
              >
                <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-forest text-xs font-bold text-white">
                  {user.image ? (
                    <SmartImage src={user.image} alt={user.name} className="h-8 w-8 rounded-full" iconClass="h-4 w-4" />
                  ) : (
                    (user.name || 'U').charAt(0).toUpperCase()
                  )}
                </span>
                <span className="max-w-[110px] truncate text-sm font-semibold text-ink">{user.name}</span>
                <ChevronDown className={`h-4 w-4 text-muted transition ${menuOpen ? 'rotate-180' : ''}`} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
                  <div className="border-b border-line px-4 py-3">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                      <RoleBadge role={user.role} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
                    {user.role === 'operator' && !user.isVerified && (
                      <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800">
                        Verification pending
                      </p>
                    )}
                  </div>
                  <div className="p-1.5">
                    <Link
                      href={dashboardPath(user.role)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-sand"
                    >
                      <LayoutDashboard className="h-4 w-4 text-forest" /> Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-sand"
                    >
                      <UserRound className="h-4 w-4 text-forest" /> Profile
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Login</Link>
              <Link href="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-paper text-forest lg:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-cream px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
                  isActive(l.href) ? 'bg-forest text-white' : 'text-ink hover:bg-sand'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 border-t border-line pt-3">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <p className="text-sm font-bold">{user.name}</p>
                  <RoleBadge role={user.role} />
                </div>
                <Link href={dashboardPath(user.role)} className="btn-primary w-full">Dashboard</Link>
                <Link href="/dashboard/profile" className="btn-outline w-full">Profile</Link>
                <button type="button" onClick={logout} className="btn-danger w-full">Logout</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" className="btn-outline w-full">Login</Link>
                <Link href="/register" className="btn-primary w-full">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
