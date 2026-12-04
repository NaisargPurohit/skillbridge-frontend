import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { FloatingNavbar } from '../components/nav/FloatingNavbar.jsx';
import { FaqButton } from '../components/nav/FaqButton.jsx';
import { useAuth } from '../features/auth/useAuth.js';

/**
 * PublicLayout serves the landing page, documentation, and static public pages.
 */
export function PublicLayout() {
  const { isAuthenticated, coins } = useAuth();
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);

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
      {/* Floating Glass-Dock Public Header */}
      <FloatingNavbar
        variant="surface"
        testId="public-navbar"
        navLinks={navLinks}
        faqSlot={<FaqButton />}
        isAuthenticated={isAuthenticated}
        coins={coins}
        scrolled={scrolled}
      />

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
