import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ProgressRail } from '../ProgressRail.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { sceneRegistry } from '../sceneRegistry.js';

describe('ProgressRail component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders one button per scene in the registry with correct aria-label', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} />
      </ScrollProvider>
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(sceneRegistry.length);

    sceneRegistry.forEach((scene) => {
      const btn = screen.getByRole('button', { name: scene.title });
      expect(btn).toBeInTheDocument();
    });
  });

  it('sets aria-current on the active scene button', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} activeSceneId="match" />
      </ScrollProvider>
    );

    const activeBtn = screen.getByRole('button', { name: 'See exactly why you match' });
    expect(activeBtn).toHaveAttribute('aria-current', 'step');

    const heroBtn = screen.getByRole('button', { name: 'Skills meet real work' });
    expect(heroBtn).not.toHaveAttribute('aria-current');
  });

  it('renders a thin overall progress bar', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} />
      </ScrollProvider>
    );

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toBeInTheDocument();
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
  });

  it('clicking a scene button triggers smooth scroll navigation', () => {
    const scrollIntoViewMock = vi.fn();
    const mockElement = document.createElement('section');
    mockElement.id = 'work';
    mockElement.scrollIntoView = scrollIntoViewMock;
    document.body.appendChild(mockElement);

    render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} />
      </ScrollProvider>
    );

    const workBtn = screen.getByRole('button', { name: 'Do the work and keep the streak' });
    fireEvent.click(workBtn);

    expect(scrollIntoViewMock).toHaveBeenCalled();
    document.body.removeChild(mockElement);
  });

  it('renders mobile layout as a slim strip without backdrop blur or frosted pill, while preserving desktop classes', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} activeSceneId="hero" />
      </ScrollProvider>
    );

    const nav = container.querySelector('nav[aria-label="Story scenes"]');
    expect(nav).toBeInTheDocument();

    // Mobile: no frosted pill, no backdrop blur, on the edge
    expect(nav).toHaveClass('bg-transparent');
    expect(nav).toHaveClass('backdrop-blur-none');
    expect(nav).toHaveClass('border-0');
    expect(nav).toHaveClass('right-0');

    // Desktop classes preserved
    expect(nav).toHaveClass('md:bg-ink/75');
    expect(nav).toHaveClass('md:backdrop-blur-md');
    expect(nav).toHaveClass('md:border');
    expect(nav).toHaveClass('md:right-6');

    // 44px transparent hit areas on all buttons
    const buttons = screen.getAllByRole('button');
    buttons.forEach((btn) => {
      expect(btn).toHaveClass('h-11');
      expect(btn).toHaveClass('w-11');
    });

    // Visual dots have width at most 10px (<= 12px)
    const heroDot = container.querySelector('[data-testid="progress-dot-hero"]');
    expect(heroDot).toHaveClass('w-2.5'); // 10px <= 12px
    const gapDot = container.querySelector('[data-testid="progress-dot-gap"]');
    expect(gapDot).toHaveClass('w-2'); // 8px <= 12px
  });

  it('uses contrast-safe colors when active scene is light (theme: light)', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} activeSceneId="join" />
      </ScrollProvider>
    );

    // Active marker on light scene uses teal with dark ink ring
    const activeDot = container.querySelector('[data-testid="progress-dot-join"]');
    expect(activeDot).toHaveClass('bg-teal');
    expect(activeDot).toHaveClass('ring-ink/30');

    // Inactive dots on light scene use dark ink (bg-ink/60) with >= 3:1 contrast on sand
    const inactiveDot = container.querySelector('[data-testid="progress-dot-hero"]');
    expect(inactiveDot).toHaveClass('bg-ink/60');
  });

  it('uses contrast-safe colors when active scene is dark (theme: dark)', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} activeSceneId="match" />
      </ScrollProvider>
    );

    // Active marker on dark scene uses teal with teal-soft ring for high contrast
    const activeDot = container.querySelector('[data-testid="progress-dot-match"]');
    expect(activeDot).toHaveClass('bg-teal');
    expect(activeDot).toHaveClass('ring-teal-soft/60');

    // Inactive dots on dark scene use light sand (bg-sand/65) with >= 3:1 contrast on ink
    const inactiveDot = container.querySelector('[data-testid="progress-dot-join"]');
    expect(inactiveDot).toHaveClass('bg-sand/65');
  });

  it('renders ten visible dots on desktop on both dark and light scenes with at least 3:1 contrast', () => {
    const { container, rerender } = render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} activeSceneId="work" />
      </ScrollProvider>
    );

    // On dark scene (work): 10 dots rendered
    const dots = container.querySelectorAll('[data-testid^="progress-dot-"]');
    expect(dots).toHaveLength(10);

    const activeDot = container.querySelector('[data-testid="progress-dot-work"]');
    expect(activeDot).toHaveClass('bg-teal');
    expect(activeDot).toHaveClass('h-6');

    // Inactive dots on desktop use md:bg-sand/75 (contrast > 9:1 against ink pill)
    dots.forEach((dot) => {
      if (dot !== activeDot) {
        expect(dot.className).toContain('md:bg-sand/75');
      }
    });

    // On light scene (gap):
    rerender(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} activeSceneId="gap" />
      </ScrollProvider>
    );

    const activeGapDot = container.querySelector('[data-testid="progress-dot-gap"]');
    expect(activeGapDot).toHaveClass('bg-teal');

    const inactiveDotsOnLight = container.querySelectorAll('[data-testid^="progress-dot-"]');
    inactiveDotsOnLight.forEach((dot) => {
      if (dot !== activeGapDot) {
        expect(dot.className).toContain('md:bg-sand/75');
      }
    });
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ProgressRail scenes={sceneRegistry} activeSceneId="hero" />
      </ScrollProvider>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
