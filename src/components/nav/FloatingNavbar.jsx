// Ported from VengeanceUI glass-dock
// Source: https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/glass-dock.json
// Note: GSAP MorphSVGPlugin is omitted because it requires a paid Club GSAP licence not present in gsap@3.12.7.

import React, { useState, useEffect, useId } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/Button.jsx';
import { MovingBorderButton } from '../ui/MovingBorderButton.jsx';
import { CoinChip } from '../ui/CoinChip.jsx';
import { ThemeSwitch } from '../ui/ThemeSwitch.jsx';
import { SkipLink } from '../ui/SkipLink.jsx';
import { Sparkles, ArrowRight, Menu, X } from 'lucide-react';
import styles from './FloatingNavbar.module.css';

/**
 * FloatingNavbar renders a detached glass-dock pill navbar for public pages and landing.
 * Supports light/dark semantic tokens, keyboard-accessible dock tooltips, and mobile drawer.
 */
export function FloatingNavbar({
  variant = 'surface', // 'hero' (dark ink over video) | 'surface' (public pages)
  navLinks = [],
  isAuthenticated = false,
  coins = 0,
  scrolled = false,
  visible = true,
  revealStyle,
  useBlur = true,
  faqSlot = null,
  testId,
  skipTargetId = 'main-content',
}) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState(null);
  const themeTooltipId = useId();
  const menuTooltipId = useId();

  useEffect(() => {
    setMobileOpen(false);
    setActiveTooltip(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!activeTooltip) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveTooltip(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTooltip]);

  const isHero = variant === 'hero';
  const blurClass = useBlur ? 'backdrop-blur-md' : '';

  const pillSurfaceClass = isHero
    ? `${useBlur ? 'bg-ink/85' : 'bg-ink/95'} border-sand/15 text-sand ${scrolled ? 'border-sand/25 shadow-ink' : 'shadow-soft-lg'}`
    : `${useBlur ? 'bg-surface-card/88' : 'bg-surface-card/98'} border-surface-border text-surface-heading ${scrolled ? 'shadow-soft-lg' : 'shadow-soft'}`;

  const drawerSurfaceClass = isHero
    ? 'border-sand/15 bg-ink/95 text-sand'
    : 'border-surface-border bg-surface-card/95 text-surface-heading';

  return (
    <header
      data-testid={testId}
      className={`${
        isHero ? 'hero-navbar fixed' : 'sticky'
      } top-3 sm:top-4 left-0 right-0 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-[1100px] transition-opacity ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={revealStyle}
    >
      <SkipLink targetId={skipTargetId} />
      <div
        className={`${styles.dockPill} rounded-2xl border ${blurClass} ${pillSurfaceClass}`}
      >
        <nav
          aria-label="Main Navigation"
          className="flex h-14 sm:h-16 items-center justify-between gap-2 px-3 sm:px-5"
        >
          {/* Left: Mobile toggle + Brand Logo */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <div className="md:hidden">
              <div
                className={styles.dockItem}
                onMouseEnter={() => setActiveTooltip('menu')}
                onMouseLeave={() => setActiveTooltip(null)}
                onFocus={() => setActiveTooltip('menu')}
                onBlur={() => setActiveTooltip(null)}
              >
                <button
                  type="button"
                  aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
                  aria-expanded={mobileOpen}
                  aria-describedby={activeTooltip === 'menu' ? menuTooltipId : undefined}
                  onClick={() => setMobileOpen((prev) => !prev)}
                  className={`rounded-xl p-1.5 sm:p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    isHero
                      ? 'text-sand/90 hover:bg-white/10 hover:text-sand'
                      : 'text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading'
                  }`}
                >
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <span
                  id={menuTooltipId}
                  role="tooltip"
                  className={`${styles.tooltipBubble} ${
                    activeTooltip === 'menu' ? styles.tooltipVisible : ''
                  } rounded-lg border border-surface-border bg-ink px-2.5 py-1 text-xs font-medium text-sand shadow-soft`}
                >
                  {mobileOpen ? 'Close menu' : 'Menu'}
                </span>
              </div>
            </div>

            <Link
              to="/"
              className={`flex items-center gap-2 rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                isHero ? 'text-sand' : 'text-surface-heading'
              }`}
            >
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <span
                className={`font-display text-sm sm:text-lg font-bold tracking-tight ${
                  isHero ? 'text-sand' : 'text-surface-heading'
                }`}
              >
                SkillBridge
              </span>
            </Link>
          </div>

          {/* Center: Desktop Text Links */}
          <div className="hidden md:flex items-center gap-1.5 lg:gap-2">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.href;
              if (item.href === '/about') {
                return (
                  <MovingBorderButton
                    key={item.href}
                    to={item.href}
                    variant="glass"
                    surface={isHero ? 'hero' : 'surface'}
                    active={isActive}
                    className="h-9 px-3 text-sm"
                  >
                    {item.label}
                  </MovingBorderButton>
                );
              }
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`${styles.navLinkPill} whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    isHero
                      ? isActive
                        ? 'bg-white/12 font-semibold text-teal-soft'
                        : 'text-sand/90 hover:bg-white/10 hover:text-teal-soft'
                      : isActive
                        ? 'bg-brand-soft font-semibold text-brand-text'
                        : 'text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right: Dock Icon Cluster + Auth Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {faqSlot && <div className="hidden md:inline-flex items-center">{faqSlot}</div>}

            <div className="hidden sm:inline-flex">
              <div
                className={styles.dockItem}
                onMouseEnter={() => setActiveTooltip('theme')}
                onMouseLeave={() => setActiveTooltip(null)}
                onFocus={() => setActiveTooltip('theme')}
                onBlur={() => setActiveTooltip(null)}
              >
                <div aria-describedby={activeTooltip === 'theme' ? themeTooltipId : undefined}>
                  <ThemeSwitch />
                </div>
                <span
                  id={themeTooltipId}
                  role="tooltip"
                  className={`${styles.tooltipBubble} ${
                    activeTooltip === 'theme' ? styles.tooltipVisible : ''
                  } rounded-lg border border-surface-border bg-ink px-2.5 py-1 text-xs font-medium text-sand shadow-soft`}
                >
                  Switch theme
                </span>
              </div>
            </div>

            {isAuthenticated && !isHero ? (
              <div className="flex items-center gap-2 sm:gap-2.5">
                <CoinChip amount={coins} size="sm" />
                <Link to="/dashboard">
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Dashboard
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <MovingBorderButton
                  to="/login"
                  variant="glass"
                  surface={isHero ? 'hero' : 'surface'}
                  active={location.pathname === '/login'}
                  className="h-9 px-2.5 sm:px-3.5 text-xs sm:text-sm"
                >
                  {isHero ? 'Login' : 'Sign In'}
                </MovingBorderButton>
                <MovingBorderButton
                  to="/register"
                  variant="primary"
                  surface={isHero ? 'hero' : 'surface'}
                  active={location.pathname === '/register'}
                  className="h-9 px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold"
                >
                  {isHero ? 'Sign up' : 'Get Started'}
                </MovingBorderButton>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className={`border-t px-4 py-3 rounded-b-2xl md:hidden ${blurClass} ${drawerSurfaceClass}`}
          >
            <div className="flex flex-col space-y-1.5">
              {navLinks.map((item) => {
                const isActive = location.pathname === item.href;
                if (item.href === '/about') {
                  return (
                    <MovingBorderButton
                      key={item.href}
                      to={item.href}
                      variant="glass"
                      surface={isHero ? 'hero' : 'surface'}
                      active={isActive}
                      onClick={() => setMobileOpen(false)}
                      containerClassName="w-full"
                      className="h-10 justify-start px-3 text-sm"
                    >
                      {item.label}
                    </MovingBorderButton>
                  );
                }
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-card px-3 py-2 text-sm font-medium transition-colors ${
                      isHero
                        ? isActive
                          ? 'bg-white/10 font-semibold text-teal-soft'
                          : 'text-sand/90 hover:bg-white/10 hover:text-teal-soft'
                        : isActive
                          ? 'bg-brand-soft font-semibold text-brand-text'
                          : 'text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {/* Mobile drawer always keeps FAQs as plain text link */}
              {!navLinks.some((l) => l.href === '/faq') && (
                <Link
                  to="/faq"
                  aria-current={location.pathname === '/faq' ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-card px-3 py-2 text-sm font-medium transition-colors ${
                    isHero
                      ? location.pathname === '/faq'
                        ? 'bg-white/10 font-semibold text-teal-soft'
                        : 'text-sand/90 hover:bg-white/10 hover:text-teal-soft'
                      : location.pathname === '/faq'
                        ? 'bg-brand-soft font-semibold text-brand-text'
                        : 'text-surface-muted hover:bg-surface-mutedBg hover:text-surface-heading'
                  }`}
                >
                  FAQs
                </Link>
              )}
              <div className="mt-2 flex items-center justify-between border-t border-surface-border/40 px-3 pt-3 sm:hidden">
                <span className="text-sm font-medium">Dark mode</span>
                <ThemeSwitch />
              </div>
              {!isAuthenticated && (
                <div className="mt-2 flex items-center gap-2 border-t border-surface-border/40 pt-3">
                  <MovingBorderButton
                    to="/login"
                    variant="glass"
                    surface={isHero ? 'hero' : 'surface'}
                    active={location.pathname === '/login'}
                    onClick={() => setMobileOpen(false)}
                    containerClassName="flex-1"
                    className="h-10 text-sm"
                  >
                    {isHero ? 'Login' : 'Sign In'}
                  </MovingBorderButton>
                  <MovingBorderButton
                    to="/register"
                    variant="primary"
                    surface={isHero ? 'hero' : 'surface'}
                    active={location.pathname === '/register'}
                    onClick={() => setMobileOpen(false)}
                    containerClassName="flex-1"
                    className="h-10 text-sm font-semibold"
                  >
                    {isHero ? 'Sign up' : 'Get Started'}
                  </MovingBorderButton>
                </div>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default FloatingNavbar;
