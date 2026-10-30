import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import { Preloader } from '../Preloader.jsx';
import { ScrollTrigger } from '../../../lib/gsap/register.js';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';

describe('Preloader component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('skips entirely when reduced motion is preferred', () => {
    const onComplete = vi.fn();
    const refreshSpy = vi.spyOn(ScrollTrigger, 'refresh');

    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <Preloader onComplete={onComplete} />
      </ScrollProvider>
    );

    expect(container).toBeEmptyDOMElement();
    expect(onComplete).toHaveBeenCalled();
    expect(refreshSpy).toHaveBeenCalled();
  });

  it('renders status message and passes accessibility audit while loading', async () => {
    const { container, unmount } = render(
      <Preloader maxWaitMs={5000} />
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('SkillBridge')).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    unmount();
  });

  it('calls onComplete and ScrollTrigger.refresh upon completion', async () => {
    const onComplete = vi.fn();
    const refreshSpy = vi.spyOn(ScrollTrigger, 'refresh');

    render(
      <Preloader onComplete={onComplete} maxWaitMs={50} />
    );

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalled();
      expect(refreshSpy).toHaveBeenCalled();
    });
  });
});
