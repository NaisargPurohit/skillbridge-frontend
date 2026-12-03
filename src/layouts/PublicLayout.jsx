import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { SkipLink } from '../components/ui/SkipLink.jsx';
import { Button } from '../components/ui/Button.jsx';
import { CoinChip } from '../components/ui/CoinChip.jsx';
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
    { label: 'About', href: '/about' },
    { label: 'FAQ', href: '/faq' },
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
    <div className="flex min-h-screen flex-col bg-sand text-surface-text selection:bg-teal-soft selection:text-teal">
      {/* Public Header */}
      <header
        className={`sticky top-0 z-40 border-b bg-sand/90 backdrop-blur-md transition-shadow duration-micro ${
          scrolled ? 'border-teal/20 shadow-soft' : 'border-teal/10'
        }`}
      >
        <SkipLink targetId="main-content" />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="rounded-card p-2 text-surface-muted hover:bg-teal/10 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Brand Logo */}
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-card p-1 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <div className="bg-teal flex h-9 w-9 items-center justify-center rounded-chip text-sand shadow-soft">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-ink">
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
                  className={`text-sm font-medium transition-colors hover:text-teal ${
                    isActive ? 'font-semibold text-teal' : 'text-surface-muted'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* User / Auth Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <CoinChip amount={coins} size="sm" />
                <Link to="/dashboard">
                  <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Dashboard
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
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
            className="border-t border-teal/10 bg-sand/95 px-4 py-3 backdrop-blur-md md:hidden"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-card px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-soft font-semibold text-teal'
                        : 'text-surface-muted hover:bg-teal/10 hover:text-ink'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Page Content */}
      <main id="main-content" tabIndex="-1" className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      {/* Public Footer */}
      <footer className="border-t border-teal/10 bg-white py-12 text-surface-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left">
              <span className="font-display text-lg font-bold text-ink">SkillBridge</span>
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
                  className="transition-colors hover:text-teal hover:underline focus-visible:outline-none focus-visible:underline"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="mt-8 border-t border-teal/10 pt-6 text-center text-xs text-surface-muted">
            <p>&copy; {new Date().getFullYear()} SkillBridge. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
