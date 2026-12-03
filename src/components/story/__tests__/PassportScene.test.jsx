import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { PassportScene } from '../scenes/PassportScene.jsx';
import { PassportCard } from '../../../features/passport/components/PassportCard.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('PassportScene (S7: Your verified Impact Passport)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "Your verified Impact Passport." as an h2 element on dark ink background', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Your verified Impact Passport.');

    const sceneEl = container.querySelector('.passport-scene');
    expect(sceneEl).toHaveClass('bg-ink');
    expect(sceneEl).toHaveClass('text-sand');
  });

  it('renders PassportCard with student name and three completed tasks with organisation and SDG chips', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    // Holder name
    expect(screen.getByTestId('passport-holder-name')).toHaveTextContent('Pragati Patel');

    // Three verified tasks
    expect(screen.getByText('Redesign the eco-club poster')).toBeInTheDocument();
    expect(screen.getByText('Audit campus food waste data')).toBeInTheDocument();
    expect(screen.getByText('Student wellbeing circle flyer')).toBeInTheDocument();

    // Organisations
    expect(screen.getByText('Campus Eco-Club')).toBeInTheDocument();
    expect(screen.getByText('Campus Sustainability Office')).toBeInTheDocument();
    expect(screen.getByText('Student Wellbeing Center')).toBeInTheDocument();

    // SDG Chips
    expect(screen.getByText('SDG 12')).toBeInTheDocument();
    expect(screen.getByText('SDG 13')).toBeInTheDocument();
    expect(screen.getByText('SDG 3')).toBeInTheDocument();
  });

  it('renders all four achievement badges: First task, Five-star, Green task, and 7-day streak', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    expect(screen.getByTestId('passport-badge-first-task')).toHaveTextContent('First task');
    expect(screen.getByTestId('passport-badge-five-star')).toHaveTextContent('Five-star');
    expect(screen.getByTestId('passport-badge-green-task')).toHaveTextContent('Green task');
    expect(screen.getByTestId('passport-badge-streak')).toHaveTextContent('7-day streak');
  });

  it('renders the mandatory non-measured disclaimer "Hours are estimates from task cards." and keeps it visible at progress 0 and 1', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    PassportScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    const disclaimer = screen.getByTestId('passport-disclaimer');
    expect(disclaimer).toBeInTheDocument();
    expect(disclaimer).toHaveTextContent('Hours are estimates from task cards.');

    // Present and visible at progress 0
    tl.progress(0);
    expect(disclaimer).toBeVisible();

    // Present and visible at progress 1
    tl.progress(1);
    expect(disclaimer).toBeVisible();
  });

  it('implements responsive two-column desktop layout (lg:grid-cols-12) and compact passport card inside scene', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const gridContainer = container.querySelector('.relative.z-10.mx-auto.grid');
    expect(gridContainer).toBeInTheDocument();
    expect(gridContainer).toHaveClass('grid-cols-1');
    expect(gridContainer).toHaveClass('lg:grid-cols-12');

    const leftCol = container.querySelector('.passport-header');
    expect(leftCol).toHaveClass('lg:col-span-5');

    const rightCol = container.querySelector('.passport-card-wrapper').parentElement;
    expect(rightCol).toHaveClass('lg:col-span-7');
  });

  it('totals end at their final values (3 tasks, 14 estimated hours, 2 green tasks) at progress 1 in GSAP timeline', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    PassportScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    // Initial state at progress 0: counters start at 0
    tl.progress(0);
    expect(screen.getByTestId('passport-total-tasks').textContent).toBe('0');
    expect(screen.getByTestId('passport-total-hours').textContent).toBe('0');
    expect(screen.getByTestId('passport-total-green').textContent).toBe('0');

    // At progress 1.0: counters finish at 3 tasks, 14 hours, 2 green tasks
    tl.progress(1);
    expect(screen.getByTestId('passport-total-tasks').textContent).toBe('3');
    expect(screen.getByTestId('passport-total-hours').textContent).toBe('14');
    expect(screen.getByTestId('passport-total-green').textContent).toBe('2');

    // Plain, non-measured wording is present
    expect(screen.getByText('Estimated Hours')).toBeInTheDocument();
    expect(screen.getByText('Completed Tasks')).toBeInTheDocument();
  });

  it('renders "Download PDF" visual button and animates pulse during timeline scrub', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    PassportScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    const downloadBtn = screen.getByTestId('passport-download-btn');
    expect(downloadBtn).toBeInTheDocument();
    expect(downloadBtn).toHaveTextContent('Download PDF');

    // Pulse at 0.90
    tl.progress(0.90);
    expect(downloadBtn).toBeVisible();

    // Settle at progress 1
    tl.progress(1);
    expect(downloadBtn).toBeVisible();
  });

  it('reduced-motion (buildStatic) displays full final state with completed totals and all badges visible', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    PassportScene.buildStatic({ q, root: container, isMobile: false, gsap });

    expect(screen.getByTestId('passport-total-tasks')).toHaveTextContent('3');
    expect(screen.getByTestId('passport-total-hours')).toHaveTextContent('14');
    expect(screen.getByTestId('passport-total-green')).toHaveTextContent('2');

    expect(screen.getByTestId('passport-badge-first-task')).toBeVisible();
    expect(screen.getByTestId('passport-badge-five-star')).toBeVisible();
    expect(screen.getByTestId('passport-badge-green-task')).toBeVisible();
    expect(screen.getByTestId('passport-badge-streak')).toBeVisible();

    expect(screen.getByTestId('passport-disclaimer')).toHaveTextContent('Hours are estimates from task cards.');
    expect(screen.getByTestId('passport-download-btn')).toBeVisible();
  });

  it('incorporates safe mobile padding (pr-14) avoiding the 44px right progress rail between 360px and 430px', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const sceneEl = container.querySelector('.passport-scene');
    expect(sceneEl).toBeInTheDocument();
    expect(sceneEl.className).toContain('pr-14');
  });

  it('reusable PassportCard component can be rendered standalone', () => {
    render(
      <PassportCard
        name="Maya Lin"
        passportId="pass_maya_01"
        totals={{ tasks: 5, hours: 22, greenTasks: 3 }}
      />
    );

    expect(screen.getByTestId('passport-holder-name')).toHaveTextContent('Maya Lin');
    expect(screen.getByTestId('passport-total-tasks')).toHaveTextContent('5');
    expect(screen.getByTestId('passport-total-hours')).toHaveTextContent('22');
    expect(screen.getByTestId('passport-total-green')).toHaveTextContent('3');
    expect(screen.getByTestId('passport-disclaimer')).toHaveTextContent('Hours are estimates from task cards.');
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PassportScene scene={{ id: 'passport', manifestId: 's7' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    PassportScene.buildStatic({ q, root: container, isMobile: false, gsap });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

