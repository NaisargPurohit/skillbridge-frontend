import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { WorkScene } from '../scenes/WorkScene.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('WorkScene (S5: Do the work and keep the streak)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "Do the work. Keep the streak." as an h2 element on dark ink background', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Do the work. Keep the streak.');

    const sceneEl = container.querySelector('.work-scene');
    expect(sceneEl).toHaveClass('bg-ink');
    expect(sceneEl).toHaveClass('text-sand');
  });

  it('applies strong dark ink gradient overlay (>= 65-75% ink coverage) so all text maintains high contrast', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    // Base dark layer has at least 75% ink opacity
    const baseDark = container.querySelector('.work-scene-base-dark');
    expect(baseDark).toBeInTheDocument();
    expect(baseDark.className).toContain('bg-ink/75');

    // Main overlay has gradient with >= 85% - 95% ink coverage
    const overlay = container.querySelector('[data-testid="work-scene-overlay"]');
    expect(overlay).toBeInTheDocument();
    expect(overlay.className).toContain('from-ink/95');
    expect(overlay.className).toContain('sm:to-ink/85');
  });

  it('uses high-contrast text color tokens exceeding 4.5:1 WCAG contrast across all labels', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    // Heading has text-sand
    const heading = screen.getByTestId('work-heading');
    expect(heading.className).toContain('text-sand');

    // Eyebrow tag has text-teal-soft
    const eyebrow = screen.getByTestId('work-eyebrow');
    expect(eyebrow.className).toContain('text-teal-soft');

    // Description paragraph has text-sand/90
    const description = screen.getByTestId('work-description');
    expect(description.className).toContain('text-sand/90');

    // Glass panel title has text-teal-soft and dark base (bg-ink/75)
    const panelTitle = screen.getByTestId('work-panel-title');
    expect(panelTitle.className).toContain('text-teal-soft');

    const glassPanel = container.querySelector('[data-testid="work-glass-panel"]');
    expect(glassPanel.className).toContain('bg-ink/75');
  });

  it('renders a glass-style panel containing TimelineStepper, StreakCalendar, and coin chip', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    const glassPanel = container.querySelector('[data-testid="work-glass-panel"]');
    expect(glassPanel).toBeInTheDocument();
    expect(glassPanel.className).toContain('backdrop-blur-md');

    // Stepper with 5 steps
    expect(screen.getByText('Applied')).toBeInTheDocument();
    expect(screen.getByText('Assigned')).toBeInTheDocument();
    expect(screen.getByText('Submitted')).toBeInTheDocument();
    expect(screen.getByText('Revision')).toBeInTheDocument();
    expect(screen.getByText('Accepted')).toBeInTheDocument();

    // Streak calendar heatmap with flame and 'Day 7'
    expect(screen.getByTestId('streak-flame-icon')).toBeInTheDocument();
    expect(screen.getByTestId('streak-count')).toHaveTextContent(/Day (7|14)/);

    // Coin chip with tabular numeral counter
    expect(screen.getByTestId('work-coin-chip')).toBeInTheDocument();
    expect(screen.getByTestId('work-coin-counter')).toBeInTheDocument();
  });

  it('stepper reaches the last step at progress 1 in GSAP timeline', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    WorkScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    // Initial state at progress 0: first step (Applied) is active
    tl.progress(0);
    const step0Wrapper = screen.getByText('Applied').closest('div[aria-current]');
    expect(step0Wrapper).toHaveAttribute('aria-current', 'step');

    // Progress 0.35: step 1 (Assigned) is active
    tl.progress(0.35);
    const step1Wrapper = screen.getByText('Assigned').closest('div[aria-current]');
    expect(step1Wrapper).toHaveAttribute('aria-current', 'step');

    // At progress 1.0: stepper reaches the last step (Accepted)
    tl.progress(1);
    const acceptedWrapper = screen.getByText('Accepted').closest('div[aria-current]');
    expect(acceptedWrapper).toBeInTheDocument();
    expect(acceptedWrapper).toHaveAttribute('aria-current', 'step');

    // Previous steps (0 to 3) are marked completed (contain Check SVG icons)
    const listItems = container.querySelectorAll('.timeline-stepper ol > li');
    expect(listItems).toHaveLength(5);
    for (let i = 0; i < 4; i++) {
      const circle = listItems[i].querySelector('.rounded-full');
      expect(circle).toHaveClass('bg-teal');
      expect(circle.querySelector('svg')).toBeInTheDocument();
    }
  });

  it('heatmap marks 14 active days at progress 1 in GSAP timeline', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    WorkScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    // Initial state at progress 0: 0 days active
    tl.progress(0);
    const initialActiveCells = container.querySelectorAll('.streak-day-cell[data-active="true"]');
    expect(initialActiveCells).toHaveLength(0);

    // At progress 1.0: all 14 days active
    tl.progress(1);
    const activeCells = container.querySelectorAll('.streak-day-cell[data-active="true"]');
    expect(activeCells).toHaveLength(14);

    activeCells.forEach((cell) => {
      expect(cell).toHaveAttribute('data-active', 'true');
      expect(cell.className).toContain('border-teal');
    });

    // Hidden list has 14 items
    const listItems = container.querySelectorAll('[data-testid="streak-active-dates-list"] li');
    expect(listItems).toHaveLength(14);
  });

  it('coin counter ends at 120 and "+20 SkillCoins" pop appears at progress 1', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    WorkScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    // At progress 0: counter starts at 100, pop hidden
    tl.progress(0);
    const coinCounter = container.querySelector('.work-coin-counter');
    expect(coinCounter.textContent).toBe('100');

    // At progress 1.0: counter ticks to 120, pop visible
    tl.progress(1);
    expect(coinCounter.textContent).toBe('120');

    const coinChip = container.querySelector('.work-coin-chip');
    expect(coinChip).toHaveAttribute('aria-label', '120 SkillCoins');

    const pop = container.querySelector('[data-testid="coin-reward-pop"]');
    expect(pop).toBeInTheDocument();
    expect(pop.textContent).toContain('+20 SkillCoins');
  });

  it('reduced-motion final state (buildStatic) shows poster background, stepper at Accepted, heatmap complete, and counter at 120', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} reduced={true} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    WorkScene.buildStatic({ q, root: container });

    // Stepper at Accepted (step 4)
    const acceptedWrapper = screen.getByText('Accepted').closest('div[aria-current]');
    expect(acceptedWrapper).toHaveAttribute('aria-current', 'step');

    // Heatmap complete: 14 active days
    const activeCells = container.querySelectorAll('.streak-day-cell[data-active="true"]');
    expect(activeCells).toHaveLength(14);

    // Coin counter at 120
    const coinCounter = container.querySelector('.work-coin-counter');
    expect(coinCounter.textContent).toBe('120');

    // Pop visible
    const pop = container.querySelector('[data-testid="coin-reward-pop"]');
    expect(pop.style.opacity).toBe('1');
    expect(pop.textContent).toContain('+20 SkillCoins');

    // Glass panel visible
    const glassPanel = container.querySelector('[data-testid="work-glass-panel"]');
    expect(glassPanel.style.opacity).toBe('1');
  });

  it('provides safe padding on phone width (360 to 430px) so no content sits under the 44px right progress rail', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    const sceneEl = container.querySelector('.work-scene');
    // Confirms pr-14 (56px) right padding which exceeds the 44px progress rail width
    expect(sceneEl.className).toContain('pr-14');
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <WorkScene scene={{ id: 'work', manifestId: 's5' }} />
      </ScrollProvider>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
