import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ScopeCardScene } from '../scenes/ScopeCardScene.jsx';
import { ScopeCardPreview, DEFAULT_SCOPE_TASK } from '../../../features/tasks/components/ScopeCardPreview.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('ScopeCardScene (S4: The Scope Clarity Card)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "A task that says exactly what it needs." as an h2 element on light sand background', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('A task that says exactly what it needs.');

    const sceneEl = container.querySelector('.scope-scene');
    expect(sceneEl).toHaveClass('bg-sand');
    expect(sceneEl).toHaveClass('text-ink');
  });

  it('renders all required scope fields in the DOM in exact order', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    // 1. Title
    expect(screen.getByText('Redesign the eco-club poster')).toBeInTheDocument();

    // 2. Deliverable
    expect(
      screen.getByText(
        'Print-ready vector PDF poster (A2) + source Figma file with reusable illustration assets.'
      )
    ).toBeInTheDocument();

    // 3. Three acceptance criteria
    expect(
      screen.getByText('High-contrast typography readable from 2 meters away')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Includes updated Eco-Club QR code linking to semester sign-up')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Exported in CMYK color space at 300 DPI with 3mm bleed margin')
    ).toBeInTheDocument();

    // 4. Skills with levels
    expect(screen.getByText('Figma')).toBeInTheDocument();
    expect(screen.getAllByText('Level 2').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Graphic Design')).toBeInTheDocument();
    expect(screen.getByText('Level 3')).toBeInTheDocument();
    expect(screen.getByText('Typography')).toBeInTheDocument();

    // 5. Effort: 6 hours
    expect(screen.getByText('6 hours')).toBeInTheDocument();

    // 6. Due date
    expect(screen.getByText('Nov 14, 2026')).toBeInTheDocument();

    // 7. Compensation: Volunteer
    expect(screen.getByText('Volunteer')).toBeInTheDocument();

    // 8. Revision limit: 2
    expect(screen.getByText('2 revisions')).toBeInTheDocument();

    // 9. SDG 12 chip
    expect(screen.getByText('SDG 12: Responsible Consumption')).toBeInTheDocument();

    // 10. Green Task leaf badge
    expect(screen.getByText('Green Task')).toBeInTheDocument();

    // Verify ordering of description list keys in the DOM
    const dts = Array.from(container.querySelectorAll('dt')).map((dt) => dt.textContent.trim());
    expect(dts).toEqual([
      'Deliverable',
      'Acceptance Criteria',
      'Skills with Levels',
      'Effort',
      'Due Date',
      'Compensation',
      'Revision Limit',
    ]);
  });

  it('field labels are real label/value pairs using a semantic description list (<dl>, <dt>, <dd>)', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    const dl = container.querySelector('dl');
    expect(dl).not.toBeNull();

    const dts = container.querySelectorAll('dt');
    const dds = container.querySelectorAll('dd');

    expect(dts.length).toBeGreaterThanOrEqual(7);
    expect(dds.length).toBeGreaterThanOrEqual(7);
  });

  it('renders side note: "No card, no task. Clear scope means fewer disputes."', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    expect(
      screen.getByText(/No card, no task\. Clear scope means fewer disputes\./i)
    ).toBeInTheDocument();
  });

  it('stamp does not overlap the revision limit field, sits at the top-right header edge', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    const stamp = container.querySelector('[data-testid="ready-to-publish-stamp"]');
    expect(stamp).not.toBeNull();
    expect(stamp).toHaveTextContent(/Ready to publish/i);

    // Verify the stamp is positioned in the top-right corner, away from the bottom metadata grid
    expect(stamp.className).toContain('-top-');
    expect(stamp.className).not.toContain('-bottom-');

    // Verify revision limit field is unobstructed in the bottom metadata grid
    const revisionField = container.querySelector('.scope-value-revisions');
    expect(revisionField).not.toBeNull();
    expect(revisionField).toHaveTextContent('2 revisions');
    expect(revisionField.closest('.scope-meta-item')).toBeInTheDocument();
    // Revision field is not inside or overlapped by the stamp
    expect(stamp.contains(revisionField)).toBe(false);
  });

  it('card and side note form one centered block grid with wide desktop card and stacked mobile layout', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    const gridBlock = container.querySelector('.scope-scene .grid');
    expect(gridBlock).not.toBeNull();
    expect(gridBlock.className).toContain('justify-center');
    expect(gridBlock.className).toContain('mx-auto');
    expect(gridBlock.className).toContain('grid-cols-1');
    expect(gridBlock.className).toContain('lg:grid-cols-[minmax(0,700px)_minmax(280px,340px)]');
  });

  it('timeline animation: checkboxes start unticked and end ticked at progress 1', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} reduced={false} />
      </ScrollProvider>
    );

    const tl = gsap.timeline();
    const q = gsap.utils.selector(container);

    ScopeCardScene.build({
      timeline: tl,
      q,
      gsap,
      root: container,
      isMobile: false,
    });

    const checkboxes = container.querySelectorAll('.scope-checkbox');
    const checkPaths = container.querySelectorAll('.scope-check-path');

    expect(checkboxes).toHaveLength(3);
    expect(checkPaths).toHaveLength(3);

    // At progress 0: checkboxes are empty / unticked
    tl.progress(0);
    checkboxes.forEach((cb) => {
      expect(cb.getAttribute('aria-checked')).toBe('false');
    });

    // At progress 0.55: first checkbox is ticking/ticked
    tl.progress(0.55);
    expect(checkboxes[0].getAttribute('aria-checked')).toBe('true');
    expect(checkboxes[2].getAttribute('aria-checked')).toBe('false');

    // At progress 1.0: all three checkboxes end ticked
    tl.progress(1);
    checkboxes.forEach((cb) => {
      expect(cb.getAttribute('aria-checked')).toBe('true');
    });
    checkPaths.forEach((path) => {
      const offset = Number(path.style.strokeDashoffset || 0);
      expect(offset).toBeCloseTo(0, 1);
    });

    // Reverse scrubbing back to 0: checkboxes return to unticked
    tl.progress(0);
    checkboxes.forEach((cb) => {
      expect(cb.getAttribute('aria-checked')).toBe('false');
    });
  });

  it('reduced-motion static state (buildStatic) displays full card, all fields, ticked checkboxes, and stamp', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} reduced={true} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    ScopeCardScene.buildStatic({ q, root: container });

    // Checkboxes are ticked in static layout
    const checkboxes = container.querySelectorAll('.scope-checkbox');
    checkboxes.forEach((cb) => {
      expect(cb.getAttribute('aria-checked')).toBe('true');
    });

    // Check paths have strokeDashoffset 0
    const checkPaths = container.querySelectorAll('.scope-check-path');
    checkPaths.forEach((path) => {
      expect(path.style.strokeDashoffset).toBe('0');
    });

    // Stamp is visible and rotated
    const stamp = container.querySelector('[data-testid="ready-to-publish-stamp"]');
    expect(stamp.style.opacity).toBe('1');
    expect(stamp.style.transform).toContain('rotate(-8deg)');

    // Side note is visible
    const sideNote = container.querySelector('[data-testid="scope-side-note"]');
    expect(sideNote.style.opacity).toBe('1');
  });

  it('provides safe padding on mobile so no text, card or button sits under the 44px right progress rail', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    const sceneEl = container.querySelector('.scope-scene');
    // Confirms pr-14 (56px) right padding which exceeds the 44px progress rail width
    expect(sceneEl.className).toContain('pr-14');
  });

  it('ScopeCardPreview is reusable standalone with custom or default task props', () => {
    const customTask = {
      ...DEFAULT_SCOPE_TASK,
      title: 'Audit dining hall composting signage',
      effort: '4 hours',
      compensation: '+20 SkillCoins',
    };

    render(<ScopeCardPreview task={customTask} reduced={true} />);

    expect(screen.getByText('Audit dining hall composting signage')).toBeInTheDocument();
    expect(screen.getByText('4 hours')).toBeInTheDocument();
    expect(screen.getByText('+20 SkillCoins')).toBeInTheDocument();
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ScopeCardScene scene={{ id: 'scopecard', manifestId: 's4' }} />
      </ScrollProvider>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
