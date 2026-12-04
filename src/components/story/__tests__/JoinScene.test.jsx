import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { JoinScene } from '../scenes/JoinScene.jsx';
import { Coin } from '../Coin.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('JoinScene (S2: Join and 100 SkillCoins)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "Join and get 100 SkillCoins." as an h2 element on light sand theme', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} />
      </ScrollProvider>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Join and get 100 SkillCoins.');

    const sceneEl = container.querySelector('.join-scene');
    expect(sceneEl).toHaveClass('bg-sand');
    expect(sceneEl).toHaveClass('text-ink');
  });

  it('the note text exists: "SkillCoins are points, not money. They cannot be bought or sold."', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} />
      </ScrollProvider>
    );

    const note = screen.getByText('SkillCoins are points, not money. They cannot be bought or sold.');
    expect(note).toBeInTheDocument();
  });

  it('renders mock sign-up card with name, email, and role chips', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} />
      </ScrollProvider>
    );

    // Static mock card container exists
    const card = container.querySelector('.join-card');
    expect(card).toBeInTheDocument();

    // Name and email mock values
    expect(screen.getByText('Pragati Patel')).toBeInTheDocument();
    expect(screen.getByText('pragati.patel@university.edu')).toBeInTheDocument();

    // Role chips
    expect(screen.getByText('Student')).toBeInTheDocument();
    expect(screen.getByText('Campus Club')).toBeInTheDocument();
    expect(screen.getByText('Community Partner')).toBeInTheDocument();
  });

  it('exposes final wallet value to screen readers in a visually hidden span', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} reduced={false} />
      </ScrollProvider>
    );

    const walletChip = container.querySelector('.join-wallet-chip');
    expect(walletChip).toBeInTheDocument();
    expect(walletChip).toHaveAttribute('aria-label', 'Wallet: 100 SkillCoins');

    // Visually hidden final text for screen readers once
    const srText = walletChip.querySelector('.sr-only');
    expect(srText).toHaveTextContent('100 SkillCoins');

    // Visual animated counter has aria-hidden=true to prevent live spam
    const visualDisplay = walletChip.querySelector('[aria-hidden="true"]');
    expect(visualDisplay).toBeInTheDocument();
  });

  it('renders 24 coins on desktop and 14 coins on mobile', () => {
    const { container: desktopContainer } = render(
      <ScrollProvider forceReduced={false}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} isMobile={false} />
      </ScrollProvider>
    );
    const desktopCoins = desktopContainer.querySelectorAll('.join-coin');
    expect(desktopCoins).toHaveLength(24);

    const { container: mobileContainer } = render(
      <ScrollProvider forceReduced={false}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} isMobile={true} />
      </ScrollProvider>
    );
    const mobileCoins = mobileContainer.querySelectorAll('.join-coin');
    expect(mobileCoins).toHaveLength(14);
  });

  it('counter reaches 100 at progress 1 and 0 at progress 0 in GSAP timeline', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} reduced={false} />
      </ScrollProvider>
    );

    const tl = gsap.timeline();
    const q = gsap.utils.selector(container);

    JoinScene.build({
      timeline: tl,
      q,
      gsap,
      root: container,
      isMobile: false,
    });

    const counter = container.querySelector('.join-wallet-counter');

    // At progress 0, counter is 0
    tl.progress(0);
    expect(counter.textContent).toBe('0');

    // At progress 1, counter reaches exactly 100
    tl.progress(1);
    expect(counter.textContent).toBe('100');

    // Reversible: scrub back to 0
    tl.progress(0);
    expect(counter.textContent).toBe('0');
  });

  it('reduced-motion shows the final state: card filled, wallet shows 100, note visible', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} reduced={true} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    JoinScene.buildStatic({ q, root: container });

    // Wallet shows 100
    const counter = container.querySelector('.join-wallet-counter');
    expect(counter.textContent).toBe('100');

    // Note is visible
    const note = container.querySelector('.join-note');
    expect(note).toBeVisible();

    // Card and filled fields are visible
    const card = container.querySelector('.join-card');
    expect(card).toBeVisible();
    expect(screen.getByText('Pragati Patel')).toBeVisible();
    expect(screen.getByText('pragati.patel@university.edu')).toBeVisible();
    expect(screen.getByText('Student')).toBeVisible();
  });

  it('renders field text exactly once without duplicate overlapping placeholder elements', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} />
      </ScrollProvider>
    );

    // No duplicate placeholder layers
    expect(container.querySelectorAll('.join-placeholder')).toHaveLength(0);

    // Name and email exist exactly once in the card
    const nameMatches = screen.getAllByText('Pragati Patel');
    expect(nameMatches).toHaveLength(1);

    const emailMatches = screen.getAllByText('pragati.patel@university.edu');
    expect(emailMatches).toHaveLength(1);
  });

  it('wallet chip displays "100 SkillCoins" with tabular numbers and keeps falling coins anchored away from the label', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} reduced={true} />
      </ScrollProvider>
    );

    const walletChip = container.querySelector('.join-wallet-chip');
    expect(walletChip).toBeInTheDocument();
    expect(walletChip).toHaveClass('min-w-[9.75rem]');

    // Contains tabular numerals and "SkillCoins" label
    const counter = walletChip.querySelector('.join-wallet-counter');
    expect(counter).toHaveClass('tabular-nums');
    expect(counter.textContent).toBe('100');
    expect(walletChip).toHaveTextContent('SkillCoins');

    // Coins layer is anchored to the left at the coin icon, not covering the text label
    const coinsLayer = container.querySelector('.join-coins-layer');
    expect(coinsLayer).toBeInTheDocument();
    expect(coinsLayer).toHaveClass('left-[22px]');
    expect(coinsLayer).not.toHaveClass('right-4');
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <JoinScene scene={{ id: 'join', manifestId: 's2' }} />
      </ScrollProvider>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe('Coin component', () => {
  it('renders SVG amber coin with bridge emblem and highlight', () => {
    const { container } = render(<Coin size={32} className="test-coin" />);

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('width', '32');
    expect(svg).toHaveAttribute('height', '32');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('test-coin');

    // Emblem and highlight elements exist
    const emblem = container.querySelector('.coin-bridge-emblem');
    expect(emblem).toBeInTheDocument();

    const highlight = container.querySelector('ellipse');
    expect(highlight).toBeInTheDocument();
  });
});
