import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { SkipLink } from '../components/ui/SkipLink.jsx';
import { Button } from '../components/ui/Button.jsx';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { ThemeSwitch } from '../components/ui/ThemeSwitch.jsx';
import { useAuth } from '../features/auth/useAuth.js';
import { Sparkles, ArrowRight, Menu, X } from 'lucide-react';

/**
 * PublicLayout serves the landing page, documentation, and static public pages.
 */
export function PublicLayout() {
  const { isAuthenticated, coins } = useAuth();
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (isLanding) {
    return <Outlet />;
  }

  const navLinks = [
    { label: 'Explore Tasks', href: '/tasks' },
    { label: 'About us', href: '/about' },
    { label: 'FAQs', href: '/faq' },
    { label: 'Contact', href: '/contact' },
  ];

  const footerLinks = [
    { label: 'About', href: '/about' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Accessibility', href: '/accessibility' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-surface-page text-surface-text selection:bg-teal-soft selection:text-teal">
      {/* Public Header */}
      <header
        className={`sticky top-0 z-40 border-b bg-surface-page/90 backdrop-blur-md transition-shadow duration-micro ${
          scrolled ? 'border-surface-border shadow-soft' : 'border-surface-border/70'
        }`}
      >
        <SkipLink targetId="main-content" />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-card p-1.5 sm:p-2 text-surface-muted hover:bg-surface-mutedBg md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Brand Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 rounded-card p-1 text-surface-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <div className="bg-teal flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-chip text-sand shadow-soft">
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <span className="font-display text-base sm:text-xl font-bold tracking-tight text-surface-heading">
                SkillBridge
              </span>
            </Link>
          </div>

          {/* Navigation */}
          <nav aria-label="Main Navigation" className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap text-sm font-medium transition-colors hover:text-brand-text ${
                    isActive ? 'font-semibold text-brand-text' : 'text-surface-muted'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* User / Auth Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <ThemeSwitch className="hidden sm:inline-flex" />
            {isAuthenticated ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <CoinChip amount={coins} size="sm" />
                <Link to="/dashboard">
                  <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Dashboard
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-3">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="px-2 sm:px-3">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" className="px-2 sm:px-3">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-surface-border bg-surface-card/95 px-4 py-3 backdrop-blur-md md:hidden"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-card px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-brand-soft font-semibold text-brand-text'
                        : 'text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-2 flex items-center justify-between border-t border-surface-border px-3 pt-3 sm:hidden">
                <span className="text-sm font-medium text-surface-text">Dark mode</span>
                <ThemeSwitch />
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Page Content */}
      <main id="main-content" tabIndex="-1" className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      {/* Public Footer */}
      <footer className="border-t border-surface-border bg-surface-card py-12 text-surface-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
              <span className="font-display text-lg font-bold text-surface-heading">SkillBridge</span>
              <p className="font-body max-w-md text-xs leading-relaxed text-surface-muted">
                A verified campus micro-work bridge connecting student potential with real-world
                campus impact. Earn SkillCoins and build a verifiable Impact Passport.
              </p>
            </div>

            <nav aria-label="Footer Navigation" className="flex flex-wrap justify-center gap-4 text-xs sm:gap-6">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="transition-colors hover:text-brand-text hover:underline focus-visible:outline-none focus-visible:underline"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="mt-8 border-t border-surface-border pt-6 text-center text-xs text-surface-muted">
            <p>&copy; {new Date().getFullYear()} SkillBridge. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
