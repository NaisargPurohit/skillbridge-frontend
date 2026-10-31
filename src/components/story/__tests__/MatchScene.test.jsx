import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MatchScene } from '../scenes/MatchScene.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('MatchScene (S3: See exactly why you match)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "See exactly why you match." as an h2 element on dark ink theme', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} />
      </ScrollProvider>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('See exactly why you match.');

    const sceneEl = container.querySelector('.match-scene');
    expect(sceneEl).toHaveClass('bg-ink');
    expect(sceneEl).toHaveClass('text-sand');

    // Supporting sentence exists
    expect(
      screen.getByText('A transparent breakdown of your skills, course tools, and availability before you apply.')
    ).toBeInTheDocument();
  });

  it('renders three mock task cards with title, organisation, effort, and Green Task badge on one', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} />
      </ScrollProvider>
    );

    const cards = container.querySelectorAll('.match-card');
    expect(cards).toHaveLength(3);

    // Card 1: Green Task
    expect(screen.getByText('Campus Bike Share Map')).toBeInTheDocument();
    expect(screen.getByText('Sustainability Office')).toBeInTheDocument();
    expect(screen.getByText('3 hours')).toBeInTheDocument();
    expect(screen.getByText('Green Task')).toBeInTheDocument();

    // Card 2 (Highlighted): Club Fair
    expect(screen.getByText('Club Fair Visual Identity')).toBeInTheDocument();
    expect(screen.getByText('Student Union Board')).toBeInTheDocument();
    expect(screen.getByText('6 hours')).toBeInTheDocument();
    const highlightedCard = container.querySelector('.match-card-highlighted');
    expect(highlightedCard).toBeInTheDocument();

    // Card 3: Alumni Mentorship
    expect(screen.getByText('Alumni Mentorship Directory')).toBeInTheDocument();
    expect(screen.getByText('Career Services')).toBeInTheDocument();
    expect(screen.getByText('4 hours')).toBeInTheDocument();
  });

  it('ring label reads "82 percent match" and has role="img"', () => {
    render(
      <ScrollProvider forceReduced={false}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} reduced={false} />
      </ScrollProvider>
    );

    const ring = screen.getByRole('img', { name: '82 percent match' });
    expect(ring).toBeInTheDocument();
    expect(ring).toHaveAttribute('aria-label', '82 percent match');
  });

  it('chips are real list items and exist in exact required order', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} />
      </ScrollProvider>
    );

    const list = container.querySelector('.match-chips-list');
    expect(list).not.toBeNull();
    expect(list.tagName.toLowerCase()).toBe('ul');

    const chips = container.querySelectorAll('.match-chip');
    expect(chips).toHaveLength(4);

    const expectedTexts = [
      'Meets 4 of 5 required skills',
      'Figma 3 of 3',
      'Missing: Illustrator',
      'You have 8 free hours, 6 needed',
    ];

    chips.forEach((chip, idx) => {
      expect(chip.tagName.toLowerCase()).toBe('li');
      expect(chip).toHaveTextContent(expectedTexts[idx]);
    });
  });

  it('renders second panel titled "How to reach 90%" with lock icon and caption', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} />
      </ScrollProvider>
    );

    expect(screen.getByText('How to reach 90%')).toBeInTheDocument();
    expect(
      screen.getByText('Full breakdown is a premium feature, unlocked with SkillCoins.')
    ).toBeInTheDocument();
  });

  it('counter reaches 82% at progress 0.6 and stays 82% at progress 1, 0% at progress 0', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} reduced={false} />
      </ScrollProvider>
    );

    const tl = gsap.timeline();
    const q = gsap.utils.selector(container);

    MatchScene.build({
      timeline: tl,
      q,
      gsap,
      root: container,
      isMobile: false,
    });

    const counter = container.querySelector('.match-ring-counter');

    // At progress 0, counter is 0%
    tl.progress(0);
    expect(counter.textContent).toBe('0%');

    // At progress 0.6, counter reaches 82%
    tl.progress(0.6);
    expect(counter.textContent).toBe('82%');

    // At progress 1, counter remains 82%
    tl.progress(1);
    expect(counter.textContent).toBe('82%');

    // Reverse scrubbing to 0
    tl.progress(0);
    expect(counter.textContent).toBe('0%');
  });

  it('reduced-motion shows the final state: cards visible, ring at 82%, chips and panel visible', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} reduced={true} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    MatchScene.buildStatic({ q, root: container });

    // Counter shows 82%
    const counter = container.querySelector('.match-ring-counter');
    expect(counter.textContent).toBe('82%');

    // Ring strokeDashoffset is targetOffset (49.76)
    const ringCircle = container.querySelector('.match-ring-circle');
    expect(Number(ringCircle.getAttribute('stroke-dashoffset') || ringCircle.style.strokeDashoffset)).toBeCloseTo(49.76, 1);

    // Chips visible
    const chips = container.querySelectorAll('.match-chip');
    chips.forEach((chip) => {
      expect(chip).toBeVisible();
    });

    // Premium panel visible
    const premiumPanel = container.querySelector('.match-premium-panel');
    expect(premiumPanel).toBeVisible();
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <MatchScene scene={{ id: 'match', manifestId: 's3' }} />
      </ScrollProvider>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
