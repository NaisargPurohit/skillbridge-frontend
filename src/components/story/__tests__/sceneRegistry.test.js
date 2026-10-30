import { describe, it, expect } from 'vitest';
import { sceneRegistry, getSceneById } from '../sceneRegistry.js';

describe('sceneRegistry integrity', () => {
  it('contains exactly ten story scenes in correct order', () => {
    expect(sceneRegistry).toHaveLength(10);

    const expectedIds = [
      'hero',
      'gap',
      'join',
      'match',
      'scopecard',
      'work',
      'review',
      'passport',
      'premium',
      'finish',
    ];

    expect(sceneRegistry.map((s) => s.id)).toEqual(expectedIds);
  });

  it('each scene has required properties: id, title, desktopLength, mobileLength, and component', () => {
    sceneRegistry.forEach((scene) => {
      expect(scene).toHaveProperty('id');
      expect(typeof scene.id).toBe('string');
      expect(scene.id.length).toBeGreaterThan(0);

      expect(scene).toHaveProperty('title');
      expect(typeof scene.title).toBe('string');
      expect(scene.title.length).toBeGreaterThan(0);

      expect(scene).toHaveProperty('desktopLength');
      expect(typeof scene.desktopLength).toBe('number');

      expect(scene).toHaveProperty('mobileLength');
      expect(typeof scene.mobileLength).toBe('number');

      expect(scene).toHaveProperty('component');
      expect(scene.component).toBeDefined();
    });
  });

  it('matches pinned lengths from the project plan (hero is unpinned)', () => {
    const lengths = {
      hero: 0,
      gap: 300,
      join: 150,
      match: 200,
      scopecard: 200,
      work: 300,
      review: 150,
      passport: 150,
      premium: 150,
      finish: 200,
    };

    sceneRegistry.forEach((scene) => {
      expect(scene.desktopLength).toBe(lengths[scene.id]);
    });
  });

  it('scales mobile pin lengths to approximately 60 percent of desktop', () => {
    sceneRegistry.forEach((scene) => {
      if (scene.desktopLength === 0) {
        expect(scene.mobileLength).toBe(0);
      } else {
        const expectedMobile = Math.round(scene.desktopLength * 0.6);
        expect(scene.mobileLength).toBe(expectedMobile);
      }
    });
  });

  it('getSceneById retrieves scenes by id and manifestId', () => {
    expect(getSceneById('hero')?.id).toBe('hero');
    expect(getSceneById('s0')?.id).toBe('hero');
    expect(getSceneById('gap')?.id).toBe('gap');
    expect(getSceneById('s1')?.id).toBe('gap');
    expect(getSceneById('unknown')).toBeUndefined();
  });
});
