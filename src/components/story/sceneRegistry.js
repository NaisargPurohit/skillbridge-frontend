import React from 'react';
import { HeroScene, build as heroBuild, buildStatic as heroBuildStatic } from './scenes/HeroScene.jsx';
import {
  PlaceholderScene,
  build as placeholderBuild,
  buildStatic as placeholderBuildStatic,
} from './scenes/PlaceholderScene.jsx';
import { BRAND_COLORS } from '../../lib/assets/placeholders.js';

/**
 * Helper to produce a component bound to scene metadata for placeholders.
 */
function createPlaceholderComponent(sceneMeta) {
  const Component = function BoundPlaceholderScene(props) {
    return React.createElement(PlaceholderScene, {
      ...props,
      scene: { ...sceneMeta, ...props?.scene },
    });
  };
  Component.displayName = `Placeholder_${sceneMeta.id}`;
  Component.build = placeholderBuild;
  Component.buildStatic = placeholderBuildStatic;
  return Component;
}

/**
 * Registry of all 10 Landing Story Scenes (S0 to S9).
 *
 * Pinned lengths from the project plan:
 * - hero: 0 (not pinned)
 * - gap: 300
 * - join: 150
 * - match: 200
 * - scopecard: 200
 * - work: 300
 * - review: 150
 * - passport: 150
 * - premium: 150
 * - finish: 200
 *
 * Mobile lengths scaled to ~60% per FRONTEND_CONTEXT.md.
 */
export const sceneRegistry = [
  {
    id: 'hero',
    manifestId: 's0',
    title: 'Skills meet real work',
    description: 'The bridge between academic learning and verified campus execution.',
    desktopLength: 0,
    mobileLength: 0,
    component: HeroScene,
    build: heroBuild,
    buildStatic: heroBuildStatic,
    theme: 'dark',
    bg: BRAND_COLORS.ink,
  },
  {
    id: 'gap',
    manifestId: 's1',
    title: 'The Gap',
    description: 'The real-world gap between class theory and verified student execution.',
    desktopLength: 300,
    mobileLength: 180,
    component: createPlaceholderComponent({
      id: 'gap',
      title: 'The Gap',
      theme: 'light',
      bg: BRAND_COLORS.sand,
      description: 'Closing the disconnect between classroom theory and real campus execution.',
      desktopLength: 300,
      mobileLength: 180,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'light',
    bg: BRAND_COLORS.sand,
  },
  {
    id: 'join',
    manifestId: 's2',
    title: 'Join and 100 SkillCoins',
    description: 'Sign up and receive 100 virtual welcome SkillCoins to begin your journey.',
    desktopLength: 150,
    mobileLength: 90,
    component: createPlaceholderComponent({
      id: 'join',
      title: 'Join and 100 SkillCoins',
      theme: 'dark',
      bg: BRAND_COLORS.ink,
      description: 'Sign up and receive 100 virtual welcome SkillCoins to begin your journey.',
      desktopLength: 150,
      mobileLength: 90,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'dark',
    bg: BRAND_COLORS.ink,
  },
  {
    id: 'match',
    manifestId: 's3',
    title: 'See exactly why you match',
    description: 'Transparent skill-match breakdown showing your fit for campus projects.',
    desktopLength: 200,
    mobileLength: 120,
    component: createPlaceholderComponent({
      id: 'match',
      title: 'See exactly why you match',
      theme: 'light',
      bg: BRAND_COLORS.sand,
      description: 'Transparent skill-match breakdown showing your fit for campus projects.',
      desktopLength: 200,
      mobileLength: 120,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'light',
    bg: BRAND_COLORS.sand,
  },
  {
    id: 'scopecard',
    manifestId: 's4',
    title: 'The Scope Clarity Card',
    description: 'Fixed 2-5 hour boundaries, crystal-clear deliverables, zero guesswork.',
    desktopLength: 200,
    mobileLength: 120,
    component: createPlaceholderComponent({
      id: 'scopecard',
      title: 'The Scope Clarity Card',
      theme: 'dark',
      bg: BRAND_COLORS.ink,
      description: 'Fixed 2-5 hour boundaries, crystal-clear deliverables, zero guesswork.',
      desktopLength: 200,
      mobileLength: 120,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'dark',
    bg: BRAND_COLORS.ink,
  },
  {
    id: 'work',
    manifestId: 's5',
    title: 'Do the work and keep the streak',
    description: 'Submit deliverables, collaborate directly with organisations, build daily streak.',
    desktopLength: 300,
    mobileLength: 180,
    component: createPlaceholderComponent({
      id: 'work',
      title: 'Do the work and keep the streak',
      theme: 'light',
      bg: BRAND_COLORS.sand,
      description: 'Submit deliverables, collaborate directly with organisations, build daily streak.',
      desktopLength: 300,
      mobileLength: 180,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'light',
    bg: BRAND_COLORS.sand,
  },
  {
    id: 'review',
    manifestId: 's6',
    title: 'Both sides review, neither sees first',
    description: 'Double-blind reviews ensuring fair ratings and authentic feedback.',
    desktopLength: 150,
    mobileLength: 90,
    component: createPlaceholderComponent({
      id: 'review',
      title: 'Both sides review, neither sees first',
      theme: 'dark',
      bg: BRAND_COLORS.ink,
      description: 'Double-blind reviews ensuring fair ratings and authentic feedback.',
      desktopLength: 150,
      mobileLength: 90,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'dark',
    bg: BRAND_COLORS.ink,
  },
  {
    id: 'passport',
    manifestId: 's7',
    title: 'The Impact Passport',
    description: 'Permanent, verifiable credentials highlighting completed micro-projects.',
    desktopLength: 150,
    mobileLength: 90,
    component: createPlaceholderComponent({
      id: 'passport',
      title: 'The Impact Passport',
      theme: 'light',
      bg: BRAND_COLORS.sand,
      description: 'Permanent, verifiable credentials highlighting completed micro-projects.',
      desktopLength: 150,
      mobileLength: 90,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'light',
    bg: BRAND_COLORS.sand,
  },
  {
    id: 'premium',
    manifestId: 's8',
    title: 'Spend coins, unlock more',
    description: 'Spend virtual SkillCoins on priority listings, analytics, and perks.',
    desktopLength: 150,
    mobileLength: 90,
    component: createPlaceholderComponent({
      id: 'premium',
      title: 'Spend coins, unlock more',
      theme: 'dark',
      bg: BRAND_COLORS.ink,
      description: 'Spend virtual SkillCoins on priority listings, analytics, and perks.',
      desktopLength: 150,
      mobileLength: 90,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'dark',
    bg: BRAND_COLORS.ink,
  },
  {
    id: 'finish',
    manifestId: 's9',
    title: 'Build your bridge',
    description: 'Step into meaningful campus contribution and launch your professional future.',
    desktopLength: 200,
    mobileLength: 120,
    component: createPlaceholderComponent({
      id: 'finish',
      title: 'Build your bridge',
      theme: 'light',
      bg: BRAND_COLORS.sand,
      description: 'Step into meaningful campus contribution and launch your professional future.',
      desktopLength: 200,
      mobileLength: 120,
    }),
    build: placeholderBuild,
    buildStatic: placeholderBuildStatic,
    theme: 'light',
    bg: BRAND_COLORS.sand,
  },
];

export const SCENE_REGISTRY = sceneRegistry;

export function getSceneById(id) {
  return sceneRegistry.find((scene) => scene.id === id || scene.manifestId === id);
}

export default sceneRegistry;
