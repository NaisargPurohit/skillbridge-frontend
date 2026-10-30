import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { ScrollTrigger } from '../../../lib/gsap/register.js';
import { MOTION_CONDITIONS } from '../../../lib/gsap/motionPrefs.js';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { LandingPage } from '../../../pages/LandingPage.jsx';
import { sceneRegistry } from '../sceneRegistry.js';

describe('Landing Page Scene System & Hero (F6)', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    ScrollTrigger.getAll().forEach((t) => t.kill());
  });

  it('contains exactly one <h1> element on the page with title "Skills meet real work."', () => {
    render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <LandingPage />
        </ScrollProvider>
      </MemoryRouter>
    );

    const h1Elements = screen.getAllByRole('heading', { level: 1 });
    expect(h1Elements).toHaveLength(1);
    expect(h1Elements[0]).toHaveTextContent('Skills meet real work.');
  });

  it('every scene in the registry contains an <h2> heading inside it', () => {
    render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <LandingPage />
        </ScrollProvider>
      </MemoryRouter>
    );

    sceneRegistry.forEach((scene) => {
      const section = document.getElementById(scene.id);
      expect(section).toBeInTheDocument();

      const h2 = section.querySelector('h2');
      expect(h2).not.toBeNull();
      expect(h2.textContent.trim().length).toBeGreaterThan(0);
    });
  });

  it('renders all required accessible landmarks and skip link', () => {
    render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <LandingPage />
        </ScrollProvider>
      </MemoryRouter>
    );

    // Skip link pointing to main content
    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');

    // Landmarks
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('Hero scene renders navbar with logo, Login and Sign up buttons, subheadline, CTAs, and scroll hint', () => {
    render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <LandingPage />
        </ScrollProvider>
      </MemoryRouter>
    );

    // Navbar
    expect(screen.getByRole('link', { name: /skillbridge/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument();

    // CTA buttons
    expect(screen.getByRole('button', { name: /get started/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /see how it works/i })).toBeInTheDocument();

    // Sub-headline
    expect(
      screen.getByText(/complete fixed-scope campus micro-tasks/i)
    ).toBeInTheDocument();

    // Scroll hint
    expect(screen.getByText(/scroll to explore/i)).toBeInTheDocument();
  });

  it('reduced motion render displays all ten scenes without any ScrollTrigger pins', () => {
    // Mock matchMedia for prefers-reduced-motion: reduce
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === MOTION_CONDITIONS.reduce,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <LandingPage />
        </ScrollProvider>
      </MemoryRouter>
    );

    // Verify all 10 scene sections are rendered in DOM
    sceneRegistry.forEach((scene) => {
      const section = document.getElementById(scene.id);
      expect(section).toBeInTheDocument();
    });

    // Check that no ScrollTrigger instances have pin: true
    const activeTriggers = ScrollTrigger.getAll();
    const pinnedTriggers = activeTriggers.filter((t) => t.pin);
    expect(pinnedTriggers).toHaveLength(0);

    // Preloader is skipped under reduced motion
    expect(screen.queryByLabelText(/loading skillbridge story/i)).not.toBeInTheDocument();
  });

  it('passes axe accessibility audit without violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <LandingPage />
        </ScrollProvider>
      </MemoryRouter>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
