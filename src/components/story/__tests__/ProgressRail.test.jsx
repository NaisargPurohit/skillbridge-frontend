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
