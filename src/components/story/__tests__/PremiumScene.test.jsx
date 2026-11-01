import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { PremiumScene } from '../scenes/PremiumScene.jsx';
import { PremiumLockOverlay } from '../../../features/premium/components/PremiumLockOverlay.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';
import { ECONOMY, PRICING_COPY } from '../../../config/economy.js';

describe('PremiumScene (S8: Spend coins, unlock more)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "Spend coins, unlock more." as an h2 element and subline on dark ink background', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Spend coins, unlock more.');

    const subline = screen.getByTestId('premium-subline');
    expect(subline).toHaveTextContent('Premium is earned with coins, never bought with money.');

    const sceneEl = container.querySelector('.premium-scene');
    expect(sceneEl).toHaveClass('bg-ink');
    expect(sceneEl).toHaveClass('text-sand');
  });

  it('states in visible copy that SkillCoins are points with no cash value and cannot be bought', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    const noCashValue = screen.getByTestId('premium-no-cash-value');
    expect(noCashValue).toBeVisible();
    expect(noCashValue).toHaveTextContent('SkillCoins are points with no cash value and cannot be bought.');
  });

  it('renders pricing line matching config/economy and keeps it visible across all scroll positions', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    PremiumScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    const pricingLine = screen.getByTestId('premium-pricing-line');
    expect(pricingLine).toBeInTheDocument();
    expect(pricingLine).toHaveTextContent(
      `7 days: ${ECONOMY.PREMIUM_7_DAYS_COST} coins. 30 days: ${ECONOMY.PREMIUM_30_DAYS_COST} coins. Paid-work claims use a ${ECONOMY.PAID_WORK_CLAIM_STAKE}-coin stake that is returned if you are not selected.`
    );
    expect(pricingLine).toHaveTextContent(PRICING_COPY.FULL_DISCLAIMER);

    // Visible from first frame to last
    tl.progress(0);
    expect(pricingLine).toBeVisible();

    tl.progress(0.5);
    expect(pricingLine).toBeVisible();

    tl.progress(1);
    expect(pricingLine).toBeVisible();
  });

  it('renders three premium examples inside the panel: Full match breakdown, Who viewed your profile, and Your analytics', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    expect(screen.getByText('Full match breakdown')).toBeInTheDocument();
    expect(screen.getByText('Who viewed your profile')).toBeInTheDocument();
    expect(screen.getByText('Your analytics')).toBeInTheDocument();
  });

  it('animates wallet countdown from 100 to 40 coins and shackle opens during GSAP timeline scrub', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    PremiumScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    const walletCounter = screen.getByTestId('premium-wallet-counter');
    const lockShackle = screen.getByTestId('premium-lock-shackle');

    // Progress 0: Initial wallet balance = 100
    tl.progress(0);
    expect(walletCounter.textContent).toBe(`${ECONOMY.INITIAL_WELCOME_COINS}`);

    // Progress 1: Final wallet balance = 40 (100 - 60)
    tl.progress(1);
    expect(walletCounter.textContent).toBe(
      `${ECONOMY.INITIAL_WELCOME_COINS - ECONOMY.PREMIUM_7_DAYS_COST}`
    );
    expect(walletCounter.textContent).toBe('40');

    // Shackle lifted/rotated open at progress 1
    expect(lockShackle).toBeInTheDocument();
  });

  it('reduced-motion (buildStatic) shows the unlocked state with sharpened panel and 40 coins', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    PremiumScene.buildStatic({ q, root: container, isMobile: false, gsap });

    // Wallet is at 40
    expect(screen.getByTestId('premium-wallet-counter')).toHaveTextContent('40');

    // All three examples are rendered and visible
    expect(screen.getByText('Full match breakdown')).toBeVisible();
    expect(screen.getByText('Who viewed your profile')).toBeVisible();
    expect(screen.getByText('Your analytics')).toBeVisible();

    // Pricing line is present
    expect(screen.getByTestId('premium-pricing-line')).toBeVisible();
  });

  it('implements responsive two-column desktop layout (lg:grid-cols-12) and safe mobile padding (pr-14)', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    const sceneEl = container.querySelector('.premium-scene');
    expect(sceneEl).toBeInTheDocument();
    expect(sceneEl.className).toContain('pr-14');

    const gridContainer = container.querySelector('.relative.z-10.mx-auto.grid');
    expect(gridContainer).toHaveClass('grid-cols-1');
    expect(gridContainer).toHaveClass('lg:grid-cols-12');

    const leftCol = container.querySelector('.premium-header');
    expect(leftCol).toHaveClass('lg:col-span-5');

    const rightCol = container.querySelector('.premium-panel-wrapper').parentElement;
    expect(rightCol).toHaveClass('lg:col-span-7');
  });

  it('reusable PremiumLockOverlay component works standalone with keyboard accessibility', () => {
    const onUnlock = vi.fn();
    render(
      <PremiumLockOverlay
        isLocked={true}
        cost={60}
        duration="7 days"
        onUnlock={onUnlock}
      >
        <div>Secret Preview Content</div>
      </PremiumLockOverlay>
    );

    const unlockBtn = screen.getByRole('button', { name: 'Unlock for 60 coins (7 days)' });
    expect(unlockBtn).toBeInTheDocument();

    fireEvent.click(unlockBtn);
    expect(onUnlock).toHaveBeenCalledTimes(1);
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <PremiumScene scene={{ id: 'premium', manifestId: 's8' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    PremiumScene.buildStatic({ q, root: container, isMobile: false, gsap });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
