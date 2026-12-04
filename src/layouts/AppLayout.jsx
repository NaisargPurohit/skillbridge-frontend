import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { SkipLink } from '../components/ui/SkipLink.jsx';
import { PremiumBadge } from '../components/ui/PremiumBadge.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { ThemeSwitch } from '../components/ui/ThemeSwitch.jsx';
import { NavbarCoinChip } from '../features/wallet/index.js';
import { NotificationBell } from '../features/notifications/index.js';
import { useAuth } from '../features/auth/useAuth.js';
import { useRole } from '../features/auth/useRole.js';
import { canAccessAdmin } from '../features/auth/roles.js';
import { roleLabel } from '../lib/roleLabel.js';
import {
  Sparkles,
  Flame,
  LayoutDashboard,
  CheckSquare,
  Wallet,
  User,
  Award,
  Briefcase,
  Building2,
  Shield,
  LogOut,
  Menu,
  X,
  ChevronDown,
  TrendingUp,
  Compass,
  Eye,
  Bookmark,
  FileText,
} from 'lucide-react';

/**
 * AppLayout provides the authenticated application shell.
 *
 * Includes:
 * - Top navbar with CoinChip, notification bell placeholder, and user profile
 * - Role-tailored dynamic sidebar (student, requester, admin)
 * - Accessible mobile navigation drawer
 */
export function AppLayout() {
  const { user, isPremium, logout } = useAuth();
  const { role, isRequester, isAdmin } = useRole();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Define role-specific navigation items
  const getNavItems = () => {
    const commonItems = [
      {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        label: 'Browse Tasks',
        href: '/tasks',
        icon: CheckSquare,
      },
    ];

    if (canAccessAdmin(role)) {
      return [
        {
          label: 'Admin Console',
          href: '/admin',
          icon: Shield,
        },
        ...commonItems,
        {
          label: 'My Profile',
          href: '/profile',
          icon: User,
        },
      ];
    }

    if (isRequester) {
      return [
        {
          label: 'Requester Hub',
          href: '/requester',
          icon: Briefcase,
        },
        {
          label: 'Post New Task',
          href: '/requester/tasks/new',
          icon: Sparkles,
        },
        {
          label: 'Organisation',
          href: '/requester/organisation',
          icon: Building2,
        },
        ...commonItems,
        {
          label: 'Profile',
          href: '/profile',
          icon: User,
        },
      ];
    }

    // Default to student
    return [
      ...commonItems,
      {
        label: 'Streak Calendar',
        href: '/streak',
        icon: Flame,
      },
      {
        label: 'Analytics',
        href: '/analytics',
        icon: TrendingUp,
      },
      {
        label: 'Skill Roadmap',
        href: '/roadmap',
        icon: Compass,
      },
      {
        label: 'Premium Hub',
        href: '/premium',
        icon: Sparkles,
      },
      {
        label: 'My Wallet',
        href: '/wallet',
        icon: Wallet,
      },
      {
        label: 'Impact Passport',
        href: `/passport/${user?.passportId || user?.id || 'me'}`,
        icon: Award,
      },
      {
        label: 'Student Profile',
        href: '/profile',
        icon: User,
      },
    ];
  };

  const navItems = getNavItems();

  return (
    <div className="flex min-h-screen bg-surface-page text-surface-text">
      <SkipLink targetId="app-content" />
      {/* Desktop Sidebar */}
      <aside
        aria-label="Sidebar Navigation"
        className="hidden w-64 shrink-0 flex-col border-r border-surface-border bg-surface-card md:sticky md:top-0 md:flex md:h-screen md:overflow-y-auto"
      >
        {/* Brand header */}
        <div className="flex h-16 items-center gap-2 border-b border-surface-border px-4 overflow-hidden">
          <Link
            to="/dashboard"
            className="flex min-w-0 items-center gap-2 rounded-card text-surface-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <div className="bg-teal flex h-8 w-8 shrink-0 items-center justify-center rounded-chip text-sand shadow-soft">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="truncate font-display text-lg font-bold tracking-tight text-surface-heading">
              SkillBridge
            </span>
          </Link>
          {role && (
            <Badge variant="teal" size="sm" className="ml-auto shrink-0">
              {roleLabel(role)}
            </Badge>
          )}
        </div>

        {/* Navigation list */}
        <nav aria-label="Sidebar Navigation" className="flex-1 space-y-1.5 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 rounded-card px-3.5 py-2.5 text-sm font-medium transition-all duration-micro ${
                  isActive
                    ? 'border-teal/20 bg-brand-soft font-semibold text-brand-text shadow-soft'
                    : 'text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isActive ? 'text-brand-text' : 'text-surface-muted'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Mini Card in Sidebar */}
        <div className="border-t border-surface-border p-4">
          <div className="flex items-center gap-3">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name || 'User avatar'}
                className="border-teal/20 h-10 w-10 rounded-full border object-cover"
              />
            ) : (
              <div className="bg-brand-soft flex h-10 w-10 items-center justify-center rounded-full font-bold text-brand-text">
                {(user?.name || 'U')[0]}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-surface-heading">{user?.name || 'User'}</p>
              <p className="truncate text-xs text-surface-muted">{roleLabel(role) || 'Student'}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-chip p-1.5 text-surface-muted hover:bg-surface-mutedBg hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header
          className={`sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b bg-surface-card/95 px-4 backdrop-blur-md transition-shadow duration-micro sm:px-6 ${
            scrolled ? 'border-surface-border shadow-soft' : 'border-surface-border/70'
          }`}
        >
          <div className="flex items-center gap-3">
            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-card p-2 text-surface-muted hover:bg-surface-mutedBg md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Mobile brand logo */}
            <Link to="/dashboard" className="flex items-center gap-2 md:hidden">
              <div className="bg-teal flex h-7 w-7 items-center justify-center rounded-chip text-sand">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <span className="font-display text-base font-bold text-surface-heading">SkillBridge</span>
            </Link>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <ThemeSwitch className="hidden sm:inline-flex" />
            {/* CoinChip Balance — students only */}
            {!isRequester && !isAdmin && <NavbarCoinChip />}

            {/* Premium Indicator — students only */}
            {isPremium && !isRequester && !isAdmin && <PremiumBadge size="sm" />}

            {/* Notification Bell */}
            <NotificationBell />

            {/* User Dropdown Trigger */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-label="Open user menu"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 rounded-chip p-1 hover:bg-surface-mutedBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    className="border-teal/20 h-8 w-8 rounded-full border object-cover"
                  />
                ) : (
                  <div className="bg-teal-soft flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-teal">
                    {(user?.name || 'U')[0]}
                  </div>
                )}
                <ChevronDown className="hidden h-3.5 w-3.5 text-surface-muted sm:block" />
              </button>

              {/* User Menu Dropdown */}
              {userMenuOpen && (
                <div
                  role="menu"
                  aria-label="User Account Menu"
                  className="animate-in fade-in-50 absolute right-0 mt-2 w-56 rounded-card border border-surface-border bg-surface-card p-2 shadow-soft-lg"
                >
                  <div className="border-b border-surface-border px-3 py-2">
                    <p className="truncate text-sm font-semibold text-surface-heading">{user?.name || 'User'}</p>
                    <p className="truncate text-xs text-surface-muted">{user?.email}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-[11px] font-medium text-brand-text">
                        {roleLabel(role) || 'Student'}
                      </span>
                      {isPremium && !isRequester && !isAdmin && <PremiumBadge size="sm" />}
                    </div>
                  </div>

                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm text-surface-text hover:bg-surface-mutedBg"
                  >
                    <User className="h-4 w-4 text-surface-muted" />
                    <span>Profile Settings</span>
                  </Link>

                  {!isRequester && !isAdmin && (
                    <>
                      <Link
                        to="/premium"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm text-surface-text hover:bg-surface-mutedBg focus-visible:bg-surface-mutedBg focus-visible:outline-none"
                      >
                        <Sparkles className="h-4 w-4 text-amber dark:text-amber-soft" />
                        <span>SkillBridge Premium</span>
                      </Link>

                      <Link
                        to="/profile/views"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm text-surface-text hover:bg-surface-mutedBg focus-visible:bg-surface-mutedBg focus-visible:outline-none"
                      >
                        <Eye className="h-4 w-4 text-surface-muted" />
                        <span>Profile Views</span>
                      </Link>

                      <Link
                        to="/tasks/saved-searches"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm text-surface-text hover:bg-surface-mutedBg focus-visible:bg-surface-mutedBg focus-visible:outline-none"
                      >
                        <Bookmark className="h-4 w-4 text-surface-muted" />
                        <span>Saved Searches</span>
                      </Link>

                      <Link
                        to="/tools/resume"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm text-surface-text hover:bg-surface-mutedBg focus-visible:bg-surface-mutedBg focus-visible:outline-none"
                      >
                        <FileText className="h-4 w-4 text-surface-muted" />
                        <span>Resume Generator</span>
                      </Link>

                      <Link
                        to="/wallet"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm text-surface-text hover:bg-surface-mutedBg focus-visible:bg-surface-mutedBg focus-visible:outline-none"
                      >
                        <Wallet className="h-4 w-4 text-surface-muted" />
                        <span>SkillCoin Wallet</span>
                      </Link>
                    </>
                  )}

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-card px-3 py-2 text-sm text-danger dark:text-red-400 hover:bg-danger/10 focus-visible:bg-danger/10 focus-visible:outline-none"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
            className="fixed inset-x-0 top-16 z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-surface-border bg-surface-card p-4 shadow-soft md:hidden"
          >
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-card px-3 py-2 text-sm font-medium ${
                      isActive ? 'bg-brand-soft font-semibold text-brand-text' : 'text-surface-muted hover:bg-surface-mutedBg'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <div className="my-2 flex items-center justify-between border-t border-surface-border px-3 pt-3 sm:hidden">
                <span className="text-sm font-medium text-surface-text">Dark mode</span>
                <ThemeSwitch />
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-3 rounded-card px-3 py-2 text-sm font-medium text-danger hover:bg-danger/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>
        )}

        {/* Dynamic App Content */}
        <main id="app-content" tabIndex="-1" className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 focus:outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;

