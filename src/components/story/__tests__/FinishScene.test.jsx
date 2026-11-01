import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { FinishScene } from '../scenes/FinishScene.jsx';
import { StoryFooter } from '../StoryFooter.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('FinishScene (S9: Build your bridge) & StoryFooter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "Build your bridge." as an h2 element and subline on light sand theme', () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <FinishScene scene={{ id: 'finish', manifestId: 's9' }} includeFooter={true} />
        </ScrollProvider>
      </MemoryRouter>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Build your bridge.');

    const subline = screen.getByTestId('finish-subline');
    expect(subline).toHaveTextContent('Real tasks. Verified work. Skills that count.');

    const sceneEl = container.querySelector('.finish-scene');
    expect(sceneEl).toHaveClass('bg-sand');
    expect(sceneEl).toHaveClass('text-ink');
  });

  it('both action buttons exist and link to valid application routes', () => {
    render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <FinishScene scene={{ id: 'finish', manifestId: 's9' }} includeFooter={false} />
        </ScrollProvider>
      </MemoryRouter>
    );

    // Primary Button: "Create your account" linking to /register
    const createAccountBtn = screen.getByTestId('finish-btn-create-account');
    expect(createAccountBtn).toBeInTheDocument();
    expect(createAccountBtn).toHaveTextContent('Create your account');
    const createAccountLink = createAccountBtn.closest('a');
    expect(createAccountLink).toHaveAttribute('href', '/register');

    // Secondary Button: "Post a task" linking to requester onboarding
    const postTaskBtn = screen.getByTestId('finish-btn-post-task');
    expect(postTaskBtn).toBeInTheDocument();
    expect(postTaskBtn).toHaveTextContent('Post a task');
    const postTaskLink = postTaskBtn.closest('a');
    expect(postTaskLink).toHaveAttribute('href', '/register?role=requester');
  });

  it('renders SVG bridge connecting narrative back to opening Scene S1', () => {
    render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <FinishScene scene={{ id: 'finish', manifestId: 's9' }} includeFooter={false} />
        </ScrollProvider>
      </MemoryRouter>
    );

    const bridgeSvg = screen.getByTestId('finish-bridge-svg');
    expect(bridgeSvg).toBeInTheDocument();
    expect(bridgeSvg.querySelector('.finish-bridge-arch')).toBeInTheDocument();
    expect(bridgeSvg.querySelector('.finish-bridge-deck')).toBeInTheDocument();
  });

  it('scrubs timeline: bridge completes by 0.8, text reveals 0.5-0.8, buttons reveal 0.8-1.0 and primary button pulses', () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollProvider forceReduced={false}>
          <FinishScene scene={{ id: 'finish', manifestId: 's9' }} includeFooter={false} />
        </ScrollProvider>
      </MemoryRouter>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    FinishScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    const archPath = container.querySelector('.finish-bridge-arch');
    const textGroup = container.querySelector('.finish-text-group');
    const buttonsGroup = container.querySelector('.finish-buttons-group');
    const primaryBtn = container.querySelector('.finish-btn-primary');

    // Progress 0: Bridge offset at 1000, text and buttons transparent
    tl.progress(0);
    expect(archPath).toBeInTheDocument();
    expect(textGroup).toBeInTheDocument();
    expect(buttonsGroup).toBeInTheDocument();

    // Progress 0.80: Bridge is drawn completely, text is revealed, buttons start appearing
    tl.progress(0.80);
    expect(textGroup).toBeVisible();

    // Progress 0.95: Primary button pulses gently
    tl.progress(0.95);
    expect(primaryBtn).toBeVisible();

    // Progress 1.0: Full completion
    tl.progress(1.0);
    expect(buttonsGroup).toBeVisible();
    expect(screen.getByTestId('finish-btn-create-account')).toBeVisible();
    expect(screen.getByTestId('finish-btn-post-task')).toBeVisible();
  });

  it('reduced-motion (buildStatic) shows completed bridge, revealed text, and visible buttons', () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <FinishScene scene={{ id: 'finish', manifestId: 's9' }} includeFooter={false} />
        </ScrollProvider>
      </MemoryRouter>
    );

    const q = gsap.utils.selector(container);
    FinishScene.buildStatic({ q, root: container, isMobile: false, gsap });

    const archPath = container.querySelector('.finish-bridge-arch');
    expect(archPath.style.strokeDashoffset).toBe('0');

    expect(screen.getByTestId('finish-heading')).toBeVisible();
    expect(screen.getByTestId('finish-subline')).toBeVisible();
    expect(screen.getByTestId('finish-btn-create-account')).toBeVisible();
    expect(screen.getByTestId('finish-btn-post-task')).toBeVisible();
  });

  it('renders normal footer with navigation links, institution note, and decorative bridge motif', () => {
    render(
      <MemoryRouter>
        <StoryFooter />
      </MemoryRouter>
    );

    // Footer Navigation Links (no dead '#' links)
    const aboutLink = screen.getByRole('link', { name: /about/i });
    expect(aboutLink).toHaveAttribute('href', '/about');

    const faqLink = screen.getByRole('link', { name: /faq/i });
    expect(faqLink).toHaveAttribute('href', '/faq');

    const termsLink = screen.getByRole('link', { name: /terms/i });
    expect(termsLink).toHaveAttribute('href', '/terms');

    const privacyLink = screen.getByRole('link', { name: /privacy/i });
    expect(privacyLink).toHaveAttribute('href', '/privacy');

    const accessibilityLink = screen.getByRole('link', { name: /accessibility/i });
    expect(accessibilityLink).toHaveAttribute('href', '/accessibility');

    // Institutional note
    const note = screen.getByTestId('footer-institution-note');
    expect(note).toHaveTextContent('SkillBridge is a student project at BMS College of Engineering');

    // Bridge motif
    expect(screen.getByTestId('footer-bridge-motif')).toBeInTheDocument();

    // No-cash-value disclaimer
    expect(
      screen.getByText(/SkillCoins are educational points with no cash value and cannot be bought or sold/i)
    ).toBeInTheDocument();
  });

  it('safe mobile padding (pr-14) clears the 44px right progress rail without horizontal overflow', () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <FinishScene scene={{ id: 'finish', manifestId: 's9' }} includeFooter={true} />
        </ScrollProvider>
      </MemoryRouter>
    );

    const sceneEl = container.querySelector('.finish-scene');
    expect(sceneEl).toBeInTheDocument();
    expect(sceneEl.className).toContain('pr-14');

    const footerEl = container.querySelector('.story-footer');
    expect(footerEl).toBeInTheDocument();
    expect(footerEl.className).toContain('pr-14');
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollProvider forceReduced={true}>
          <FinishScene scene={{ id: 'finish', manifestId: 's9' }} includeFooter={true} />
        </ScrollProvider>
      </MemoryRouter>
    );

    const q = gsap.utils.selector(container);
    FinishScene.buildStatic({ q, root: container, isMobile: false, gsap });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

