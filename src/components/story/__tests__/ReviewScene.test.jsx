import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ReviewScene } from '../scenes/ReviewScene.jsx';
import { ScrollProvider } from '../../../lib/scroll/ScrollProvider.jsx';
import { gsap } from '../../../lib/gsap/register.js';

describe('ReviewScene (S6: Both sides review, neither sees first)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders heading "Both sides review. Neither sees first." as an h2 element on dark ink background', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent('Both sides review. Neither sees first.');

    const sceneEl = container.querySelector('.review-scene');
    expect(sceneEl).toHaveClass('bg-ink');
    expect(sceneEl).toHaveClass('text-sand');
  });

  it('renders two review cards: "Pragati reviews the club" and "The club reviews Pragati"', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    expect(screen.getAllByText('Pragati reviews the club').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('The club reviews Pragati').length).toBeGreaterThanOrEqual(1);
  });

  it('both cards begin face down showing a lock and "Hidden until both are in"', () => {
    render(
      <ScrollProvider forceReduced={false}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const hiddenTexts = screen.getAllByText('Hidden until both are in');
    expect(hiddenTexts).toHaveLength(2);

    const backPragati = screen.getByTestId('review-card-back-0');
    const backClub = screen.getByTestId('review-card-back-1');
    expect(backPragati).toBeInTheDocument();
    expect(backClub).toBeInTheDocument();
  });

  it('before progress 0.6 the back shows no rating text or rating numbers (only placeholder dashes)', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    ReviewScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    // Progress 0.4 (before flip at 0.6)
    tl.progress(0.4);

    const backPragati = screen.getByTestId('review-card-back-0');
    const backClub = screen.getByTestId('review-card-back-1');

    // The back MUST NOT contain real criteria names
    expect(backPragati.textContent).not.toMatch(/Clarity|Responsiveness|Fairness/i);
    expect(backClub.textContent).not.toMatch(/Quality|Communication|Timeliness/i);

    // The back MUST NOT contain numerical rating scores
    expect(backPragati.textContent).not.toMatch(/5\.0|4\.\d|\b5\b/);
    expect(backClub.textContent).not.toMatch(/5\.0|4\.\d|\b5\b/);

    // Placeholder dashes are present
    expect(backPragati.textContent).toContain('——— ————');
    expect(backClub.textContent).toContain('——— ————');

    // Front ratings are not visible before progress 0.6
    const frontPragati = screen.getByTestId('review-card-front-0');
    const frontClub = screen.getByTestId('review-card-front-1');
    expect(frontPragati).not.toBeVisible();
    expect(frontClub).not.toBeVisible();
  });

  it('at progress 1 both ratings are visible with criteria scores and short tags', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    ReviewScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    // Scrub to progress 1.0
    tl.progress(1);

    const frontPragati = screen.getByTestId('review-card-front-0');
    const frontClub = screen.getByTestId('review-card-front-1');
    expect(frontPragati).toBeVisible();
    expect(frontClub).toBeVisible();

    // Pragati's criteria visible
    expect(screen.getByText('Clarity')).toBeVisible();
    expect(screen.getByText('Responsiveness')).toBeVisible();
    expect(screen.getByText('Fairness')).toBeVisible();
    expect(screen.getByText('Clear brief & supportive mentorship')).toBeVisible();

    // Club's criteria visible
    expect(screen.getByText('Quality')).toBeVisible();
    expect(screen.getByText('Communication')).toBeVisible();
    expect(screen.getByText('Timeliness')).toBeVisible();
    expect(screen.getByText('High quality & ahead of deadline')).toBeVisible();

    // Both overall ratings 5.0 are visible
    expect(screen.getByTestId('overall-rating-pragati')).toHaveTextContent('5.0');
    expect(screen.getByTestId('overall-rating-club')).toHaveTextContent('5.0');
  });

  it('submission progress stars fill on hidden backs between progress 0.20 and 0.45', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    ReviewScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    // Progress 0: 0 filled stars
    tl.progress(0);
    const starsPragatiStart = container.querySelectorAll('.back-stars-pragati .back-star-icon.fill-amber');
    expect(starsPragatiStart).toHaveLength(0);

    // Progress 0.45: all 5 stars filled on back
    tl.progress(0.45);
    const starsPragatiFilled = container.querySelectorAll('.back-stars-pragati .back-star-icon.fill-amber');
    expect(starsPragatiFilled).toHaveLength(5);
  });

  it('small "Both submitted" badge appears during timeline scrub', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    ReviewScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    tl.progress(0);
    const badge = screen.getByTestId('both-submitted-badge');
    expect(badge).not.toBeVisible();

    tl.progress(0.55);
    expect(badge).toBeVisible();
    expect(badge).toHaveTextContent('Both submitted');
  });

  it('coin chip pops "+5 SkillCoins" for a rating of 4 or more at progress 1', () => {
    const { container } = render(
      <ScrollProvider forceReduced={false}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    const tl = gsap.timeline();
    ReviewScene.build({ timeline: tl, q, root: container, isMobile: false, gsap });

    tl.progress(0);
    const coinPop = screen.getByTestId('review-coin-pop');
    expect(coinPop).not.toBeVisible();

    tl.progress(1);
    expect(coinPop).toBeVisible();
    expect(coinPop).toHaveTextContent('+5 SkillCoins');
  });

  it('renders exact caption "Reviews stay hidden until both are submitted, or 7 days pass."', () => {
    render(
      <ScrollProvider forceReduced={true}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const caption = screen.getByTestId('review-caption');
    expect(caption).toHaveTextContent('Reviews stay hidden until both are submitted, or 7 days pass.');
  });

  it('reduced-motion (buildStatic) shows face-up cards with ratings visible', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    ReviewScene.buildStatic({ q, root: container, isMobile: false, gsap });

    const frontPragati = screen.getByTestId('review-card-front-0');
    const frontClub = screen.getByTestId('review-card-front-1');
    expect(frontPragati).toBeVisible();
    expect(frontClub).toBeVisible();

    const coinPop = screen.getByTestId('review-coin-pop');
    expect(coinPop).toBeVisible();
    expect(coinPop).toHaveTextContent('+5 SkillCoins');

    const badge = screen.getByTestId('both-submitted-badge');
    expect(badge).toBeVisible();
  });

  it('incorporates safe mobile padding (pr-14) avoiding the 44px right progress rail between 360px and 430px', () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const sceneEl = container.querySelector('.review-scene');
    expect(sceneEl).toBeInTheDocument();
    expect(sceneEl.className).toContain('pr-14');
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(
      <ScrollProvider forceReduced={true}>
        <ReviewScene scene={{ id: 'review', manifestId: 's6' }} />
      </ScrollProvider>
    );

    const q = gsap.utils.selector(container);
    ReviewScene.buildStatic({ q, root: container, isMobile: false, gsap });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
