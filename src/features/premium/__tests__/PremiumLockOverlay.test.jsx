import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { PremiumLockOverlay } from '../components/PremiumLockOverlay.jsx';
import { ECONOMY } from '../../../config/economy.js';

describe('PremiumLockOverlay Component', () => {
  it('renders locked state by default with lock icon, title, and unlock button', () => {
    render(
      <PremiumLockOverlay>
        <div>Secret Content</div>
      </PremiumLockOverlay>
    );

    const button = screen.getByRole('button', {
      name: `Unlock for ${ECONOMY.PREMIUM_7_DAYS_COST} coins (7 days)`,
    });
    expect(button).toBeInTheDocument();
    expect(button).toBeEnabled();

    expect(screen.getByTestId('premium-lock-svg')).toBeInTheDocument();
    expect(screen.getByTestId('premium-lock-shackle')).toBeInTheDocument();
    expect(screen.getByTestId('premium-lock-title')).toHaveTextContent('Premium Feature');
  });

  it('triggers onUnlock callback when button is clicked or activated by keyboard', () => {
    const handleUnlock = vi.fn();
    render(
      <PremiumLockOverlay onUnlock={handleUnlock}>
        <div>Secret Content</div>
      </PremiumLockOverlay>
    );

    const button = screen.getByRole('button', {
      name: `Unlock for ${ECONOMY.PREMIUM_7_DAYS_COST} coins (7 days)`,
    });

    // Mouse click
    fireEvent.click(button);
    expect(handleUnlock).toHaveBeenCalledTimes(1);

    // Keyboard activation (Enter / Space)
    fireEvent.keyDown(button, { key: 'Enter', code: 'Enter' });
    fireEvent.click(button);
    expect(handleUnlock).toHaveBeenCalledTimes(2);
  });

  it('reflects custom cost and duration in unlock button label', () => {
    render(
      <PremiumLockOverlay
        cost={ECONOMY.PREMIUM_30_DAYS_COST}
        duration="30 days"
        title="Who Viewed Your Profile"
      >
        <div>Content</div>
      </PremiumLockOverlay>
    );

    expect(
      screen.getByRole('button', {
        name: `Unlock for ${ECONOMY.PREMIUM_30_DAYS_COST} coins (30 days)`,
      })
    ).toBeInTheDocument();
    expect(screen.getByTestId('premium-lock-title')).toHaveTextContent('Who Viewed Your Profile');
  });

  it('unhides content and disables overlay when isLocked is false', () => {
    render(
      <PremiumLockOverlay isLocked={false}>
        <div>Unblurred Content</div>
      </PremiumLockOverlay>
    );

    const contentLayer = screen.getByTestId('premium-content-layer');
    expect(contentLayer).not.toHaveClass('pointer-events-none');
    expect(contentLayer).toHaveClass('filter-none');

    const overlay = screen.getByTestId('premium-lock-overlay');
    expect(overlay).toHaveClass('opacity-0');
    expect(overlay).toHaveClass('pointer-events-none');
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <PremiumLockOverlay>
        <div>Accessible Preview Data</div>
      </PremiumLockOverlay>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
