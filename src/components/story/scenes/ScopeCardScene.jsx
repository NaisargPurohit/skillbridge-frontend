import React, { useRef } from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { ScopeCardPreview, DEFAULT_SCOPE_TASK } from '../../../features/tasks/components/ScopeCardPreview.jsx';

/**
 * ScopeCardScene (Scene S4: The Scope Clarity Card)
 *
 * Rules:
 * - Sand background (`bg-sand text-ink`).
 * - Heading 'A task that says exactly what it needs.'
 * - Large ScopeCardPreview component showing:
 *   - title 'Redesign the eco-club poster'
 *   - deliverable
 *   - three acceptance criteria with empty checkboxes
 *   - skills with levels
 *   - effort 6 hours
 *   - due date
 *   - compensation 'Volunteer'
 *   - revision limit 2
 *   - SDG 12 chip
 *   - Green Task leaf badge
 * - Timeline:
 *   - card slides up
 *   - each field fades and types in in order (use opacity and a clip-path mask, not layout changes)
 *   - the three checkboxes tick one after another with a small check-draw SVG
 *   - at the end a 'Ready to publish' stamp rotates in with a gentle overshoot
 * - Side note fades in: 'No card, no task. Clear scope means fewer disputes.'
 * - Mobile: single column; safe padding ensuring at 360-430px no content touches the right rail; buildStatic shows fully filled card.
 * - One centered block: grid centered on page with card about 640-720px on desktop, stacked on mobile.
 * - Field labels are real label/value pairs (description list).
 * - No height animation; space reserved from start.
 */
export function ScopeCardScene({ scene: _scene, isMobile: _isMobile = false, reduced = false }) {
  const rootRef = useRef(null);

  return (
    <div
      ref={rootRef}
      data-testid="scope-card-scene"
      className="scope-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-sand dark:bg-surface-page pl-4 pr-14 py-16 text-ink dark:text-surface-heading selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-24 lg:px-8"
    >
      {/* Decorative ambient sand glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal/10 via-transparent to-transparent opacity-60"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        {/* Header: Eyebrow, Heading, and Context Subtitle */}
        <div className="scope-header mb-8 text-center sm:mb-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-chip border border-teal/30 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand-text shadow-soft">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Scope Clarity Standard</span>
          </div>

          <h2 className="font-display text-4xl font-bold tracking-tight text-ink dark:text-surface-heading sm:text-5xl lg:text-6xl">
            A task that says exactly what it needs.
          </h2>

          <p className="font-body mx-auto mt-4 max-w-2xl text-base text-surface-muted sm:text-lg lg:text-xl">
            Every project on SkillBridge begins with a verified, bounded scope—preventing endless revisions and unpaid scope creep.
          </p>
        </div>

        {/* Content Layout: One Centered Block (Grid Centered on the Page) */}
        <div className="mx-auto grid w-full grid-cols-1 items-start justify-center gap-8 lg:grid-cols-[minmax(0,700px)_minmax(280px,340px)] lg:gap-10">
          {/* Main Column: Large ScopeCardPreview (clearly wider on desktop, ~640-720px) */}
          <div className="w-full">
            <ScopeCardPreview
              task={DEFAULT_SCOPE_TASK}
              reduced={reduced}
              showStamp={true}
            />
          </div>

          {/* Side Column: Side Note Callout */}
          <div className="flex w-full flex-col justify-start lg:pt-4">
            <aside
              data-testid="scope-side-note"
              className="scope-side-note rounded-card border border-teal/20 dark:border-surface-border bg-brand-soft/60 dark:bg-surface-card p-5 shadow-soft backdrop-blur-sm sm:p-6"
              style={
                reduced
                  ? { opacity: 1, transform: 'none' }
                  : { opacity: 0, transform: 'translateY(16px)' }
              }
            >
              <div className="flex items-start gap-3.5">
                <div className="rounded-full bg-teal/15 p-2 text-brand-text shrink-0">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-text">
                    The SkillBridge Rule
                  </div>
                  <p className="mt-1 font-display text-base font-bold text-ink dark:text-surface-heading sm:text-lg">
                    &ldquo;No card, no task. Clear scope means fewer disputes.&rdquo;
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-surface-muted leading-relaxed">
                    Requester deliverables, acceptance criteria, and revision limits are fixed upfront before any student applies.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * GSAP Master Timeline for Scene S4:
 *
 * Sequence:
 * 1. 0.00 - 0.15: Card slides up
 * 2. 0.15 - 0.26: Header chips & Title fade and type in
 * 3. 0.26 - 0.38: Deliverable field fades and types in
 * 4. 0.38 - 0.50: Acceptance criteria rows fade and type in (checkboxes empty)
 * 5. 0.50 - 0.70: Checkboxes tick sequentially with check-draw SVG
 * 6. 0.70 - 0.78: Skills with levels chips fade and reveal
 * 7. 0.78 - 0.86: Metadata fields (Effort, Due Date, Compensation, Revision limit) reveal
 * 8. 0.86 - 0.94: 'Ready to publish' stamp rotates in with gentle overshoot
 * 9. 0.90 - 1.00: Side note fades in
 */
export function build(ctx) {
  const { timeline, q, gsap } = ctx;
  if (!timeline || !q || !gsap) return;

  const card = q('.scope-card');
  const headerBadges = q('.scope-field-header');
  const title = q('.scope-field-title');
  const deliverable = q('.scope-value-deliverable');
  const criteriaRows = q('.scope-criterion-item');
  const checkboxes = q('.scope-checkbox');
  const checkPaths = q('.scope-check-path');
  const skills = q('.scope-value-skills');
  const metaItems = q('.scope-meta-item');
  const stamp = q('.scope-stamp');
  const sideNote = q('.scope-side-note');

  // Initial setup: reserve all space; hide via transform, opacity, and clip-path mask
  gsap.set(card, { y: 60, opacity: 0 });
  gsap.set([headerBadges, title], { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(deliverable, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(criteriaRows, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(checkPaths, { strokeDasharray: 24, strokeDashoffset: 24 });
  gsap.set(skills, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(metaItems, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
  gsap.set(stamp, { scale: 2.2, rotation: -28, opacity: 0 });
  gsap.set(sideNote, { opacity: 0, y: 20 });

  // 1. Card slides up (0.00 to 0.15)
  timeline.to(
    card,
    {
      y: 0,
      opacity: 1,
      duration: 0.15,
      ease: 'power2.out',
    },
    0.00
  );

  // 2. Badges and Title fade and type in (0.15 to 0.26)
  timeline.to(
    [headerBadges, title],
    {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.11,
      ease: 'power1.inOut',
      stagger: 0.04,
    },
    0.15
  );

  // 3. Deliverable fades and types in (0.26 to 0.38)
  timeline.to(
    deliverable,
    {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.12,
      ease: 'power1.inOut',
    },
    0.26
  );

  // 4. Criteria rows fade and type in (0.38 to 0.50)
  timeline.to(
    criteriaRows,
    {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.12,
      ease: 'power1.inOut',
      stagger: 0.03,
    },
    0.38
  );

  // 5. Three checkboxes tick sequentially with check-draw SVG (0.50 to 0.70)
  if (checkPaths && checkPaths.length) {
    checkPaths.forEach((path, idx) => {
      const startTime = 0.50 + idx * 0.07;
      const checkboxBox = checkboxes && checkboxes[idx];

      timeline.to(
        path,
        {
          strokeDashoffset: 0,
          duration: 0.06,
          ease: 'power2.out',
          onUpdate: function () {
            const isTicked = this.progress() > 0.4;
            if (checkboxBox) {
              checkboxBox.setAttribute('aria-checked', isTicked ? 'true' : 'false');
              if (isTicked) {
                checkboxBox.classList.add('border-teal', 'dark:border-teal-soft', 'bg-brand-soft');
                checkboxBox.classList.remove('border-ink/35', 'dark:border-teal-soft/50', 'bg-surface-card', 'dark:bg-surface-mutedBg');
              } else {
                checkboxBox.classList.remove('border-teal', 'dark:border-teal-soft', 'bg-brand-soft');
                checkboxBox.classList.add('border-ink/35', 'dark:border-teal-soft/50', 'bg-surface-card', 'dark:bg-surface-mutedBg');
              }
            }
          },
        },
        startTime
      );
    });
  }

  // 6. Skills with levels fade and reveal (0.70 to 0.78)
  timeline.to(
    skills,
    {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.08,
      ease: 'power1.inOut',
    },
    0.70
  );

  // 7. Metadata fields reveal (0.78 to 0.86)
  timeline.to(
    metaItems,
    {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.08,
      stagger: 0.02,
      ease: 'power1.inOut',
    },
    0.78
  );

  // 8. 'Ready to publish' stamp rotates in with gentle overshoot (0.86 to 0.94)
  timeline.to(
    stamp,
    {
      scale: 1,
      rotation: -8,
      opacity: 1,
      duration: 0.08,
      ease: 'back.out(1.8)',
    },
    0.86
  );

  // 9. Side note fades in (0.90 to 1.00)
  timeline.to(
    sideNote,
    {
      opacity: 1,
      y: 0,
      duration: 0.10,
      ease: 'power2.out',
    },
    0.90
  );
}

/**
 * Static layout under prefers-reduced-motion:
 * Fully filled card and all elements in final state.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const card = q('.scope-card');
  const headerBadges = q('.scope-field-header');
  const title = q('.scope-field-title');
  const deliverable = q('.scope-value-deliverable');
  const criteriaRows = q('.scope-criterion-item');
  const checkboxes = q('.scope-checkbox');
  const checkPaths = q('.scope-check-path');
  const skills = q('.scope-value-skills');
  const metaItems = q('.scope-meta-item');
  const stamp = q('.scope-stamp');
  const sideNote = q('.scope-side-note');

  [card, headerBadges, title, deliverable, criteriaRows, skills, metaItems, sideNote].forEach(
    (elements) => {
      if (elements && elements.length) {
        elements.forEach((el) => {
          el.style.opacity = '1';
          el.style.transform = 'none';
          el.style.clipPath = 'none';
        });
      }
    }
  );

  if (checkPaths && checkPaths.length) {
    checkPaths.forEach((path) => {
      path.style.strokeDashoffset = '0';
    });
  }

  if (checkboxes && checkboxes.length) {
    checkboxes.forEach((cb) => {
      cb.setAttribute('aria-checked', 'true');
      cb.classList.add('border-teal', 'dark:border-teal-soft', 'bg-brand-soft');
      cb.classList.remove('border-ink/35', 'dark:border-teal-soft/50', 'bg-surface-card', 'dark:bg-surface-mutedBg');
    });
  }

  if (stamp && stamp.length) {
    stamp.forEach((s) => {
      s.style.opacity = '1';
      s.style.transform = 'rotate(-8deg) scale(1)';
    });
  }
}

ScopeCardScene.build = build;
ScopeCardScene.buildStatic = buildStatic;

export default ScopeCardScene;
