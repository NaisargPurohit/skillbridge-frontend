import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { GapScene } from '../scenes/GapScene.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('GapScene (S1: The Gap)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all four lines in the DOM in exact narrative order with an h2', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <GapScene scene={{ id: 'gap', manifestId: 's1' }} />
      </ScrollProvider>
    );

    const lineElements = [
      screen.getByText('Pragati has skills.'),
      screen.getByText('A campus club has tasks.'),
      screen.getByText('Between them, a gap.'),
      screen.getByText('SkillBridge builds the bridge.'),
    ];

    expect(lineElements[0].tagName.toLowerCase()).toBe('h2');
    expect(lineElements[1].tagName.toLowerCase()).toBe('p');
    expect(lineElements[2].tagName.toLowerCase()).toBe('p');
    expect(lineElements[3].tagName.toLowerCase()).toBe('p');

    // Confirm DOM ordering
    const parent = lineElements[0].parentElement;
    const children = Array.from(parent.children);
    const index1 = children.indexOf(lineElements[0]);
    const index2 = children.indexOf(lineElements[1]);
    const index3 = children.indexOf(lineElements[2]);
    const index4 = children.indexOf(lineElements[3]);

    expect(index1).toBeLessThan(index2);
    expect(index2).toBeLessThan(index3);
    expect(index3).toBeLessThan(index4);
  });

  it('renders markers for Pragati and Campus club with anchor positioning CSS variables', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <GapScene scene={{ id: 'gap', manifestId: 's1' }} />
      </ScrollProvider>
    );

    expect(screen.getByText('Pragati')).toBeInTheDocument();
    expect(screen.getByText('Campus club')).toBeInTheDocument();

    const ashaMarker = screen.getByText('Pragati').closest('.gap-marker');
    expect(ashaMarker).toHaveStyle({ left: 'var(--bank-right-x)', top: 'var(--bank-right-y)' });

    const clubMarker = screen.getByText('Campus club').closest('.gap-marker');
    expect(clubMarker).toHaveStyle({ left: 'var(--bank-left-x)', top: 'var(--bank-left-y)' });

    const root = container.querySelector('.gap-scene');
    expect(root).toHaveStyle({
      '--bank-left-x': '22%',
      '--bank-left-y': '65%',
      '--bank-right-x': '78%',
      '--bank-right-y': '65%',
    });
  });

  it('renders SVG bridge arch paths and placeholder cliffs/water when media is procedural', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <GapScene scene={{ id: 'gap', manifestId: 's1' }} />
      </ScrollProvider>
    );

    const bridgePath = container.querySelector('.gap-bridge-path');
    expect(bridgePath).not.toBeNull();
    expect(bridgePath).toHaveAttribute('pathLength', '1000');

    // Cliffs and water fallback present for placeholder mode
    const landscape = container.querySelector('.gap-placeholder-landscape');
    expect(landscape).not.toBeNull();
  });

  it('reduced motion render shows final state with all four lines stacked and bridge fully drawn', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <GapScene scene={{ id: 'gap', manifestId: 's1' }} reduced={true} />
      </ScrollProvider>
    );

    // All four lines stacked in container
    const stackedContainer = container.querySelector('.gap-lines-stacked');
    expect(stackedContainer).not.toBeNull();
    expect(screen.getByText('Pragati has skills.')).toBeVisible();
    expect(screen.getByText('A campus club has tasks.')).toBeVisible();
    expect(screen.getByText('Between them, a gap.')).toBeVisible();
    expect(screen.getByText('SkillBridge builds the bridge.')).toBeVisible();

    // Bridge fully drawn (strokeDashoffset 0)
    const bridgePath = container.querySelector('.gap-bridge-path');
    expect(bridgePath).toHaveAttribute('stroke-dashoffset', '0');

    // Bridge planks visible
    const planks = container.querySelectorAll('.gap-bridge-plank');
    expect(planks.length).toBeGreaterThan(0);
    planks.forEach((plank) => {
      expect(plank).toHaveAttribute('opacity', '1');
    });
  });

  it('build sets up timeline map correctly with required animation intervals', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <GapScene scene={{ id: 'gap', manifestId: 's1' }} reduced={false} />
      </ScrollProvider>
    );

    const tl = gsap.timeline();
    const q = gsap.utils.selector(container);

    GapScene.build({
      timeline: tl,
      q,
      gsap,
      root: container,
      isMobile: false,
    });

    // Check that tweens were added to the timeline
    const children = tl.getChildren();
    expect(children.length).toBeGreaterThan(0);
  });

  it('buildStatic applies full final layout to DOM elements', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <GapScene scene={{ id: 'gap', manifestId: 's1' }} reduced={false} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    GapScene.buildStatic({ q, root: container });

    const lines = container.querySelectorAll('.gap-line');
    lines.forEach((l) => {
      expect(l.style.opacity).toBe('1');
    });

    const bridgePaths = container.querySelectorAll('.gap-bridge-path');
    bridgePaths.forEach((p) => {
      expect(p.style.strokeDashoffset).toBe('0');
    });
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <GapScene scene={{ id: 'gap', manifestId: 's1' }} />
      </ScrollProvider>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
