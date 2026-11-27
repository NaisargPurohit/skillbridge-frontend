import { z } from 'zod';
import { getPlaceholderScene } from './placeholders.js';

/**
 * Zod schema for size configuration (folder and dimensions).
 */
export const SizeFolderSchema = z.object({
  folder: z.string().max(100),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

/**
 * Zod schema for an image sequence scene.
 */
export const SequenceSceneSchema = z.object({
  type: z.literal('sequence').default('sequence'),
  dir: z.string().max(200),
  frames: z.number().int().positive(),
  start: z.number().int().default(0),
  digits: z.number().int().positive().default(4),
  ext: z.string().max(20).default('webp'),
  prefix: z.string().max(50).optional().default(''),
  desktop: SizeFolderSchema,
  mobile: SizeFolderSchema,
  poster: z.string().max(300),
  focal: z.tuple([z.number(), z.number()]).default([0.5, 0.5]),
  alt: z.string().max(500).default(''),
  bg: z.string().max(50).default('#0B1F1D'),
  isPlaceholder: z.boolean().optional().default(false),
});

/**
 * Zod schema for a looping video scene.
 */
export const LoopSceneSchema = z.object({
  type: z.literal('loop').default('loop'),
  mp4: z.string().max(300),
  webm: z.string().max(300),
  poster: z.string().max(300),
  focal: z.tuple([z.number(), z.number()]).optional().default([0.5, 0.5]),
  alt: z.string().max(500).default(''),
  bg: z.string().max(50).default('#0B1F1D'),
  isPlaceholder: z.boolean().optional().default(false),
});

/**
 * Discriminated union of valid scene types.
 */
export const SceneSchema = z.discriminatedUnion('type', [
  SequenceSceneSchema,
  LoopSceneSchema,
]);

/**
 * Zod schema for the manifest root.
 * Accepts either:
 *  - scenes as an object dictionary `{ [sceneId]: scene }`
 *  - scenes as an array of scene objects containing an `id` field
 */
export const ManifestSchema = z.object({
  version: z.string().max(50).optional(),
  totalScenes: z.number().optional(),
  scenes: z.union([
    z.record(SceneSchema),
    z.array(z.intersection(SceneSchema, z.object({ id: z.string().max(50) }))).max(50),
  ]),
});

let cachedManifestPromise = null;
let cachedManifestData = null;

/**
 * Formats a specific frame URL for a sequence scene.
 *
 * @param {object} scene - Validated sequence scene object
 * @param {number} frameIndex - 0-indexed frame number
 * @param {'desktop' | 'mobile'} [size='desktop']
 * @returns {string} Fully qualified or root-relative frame URL
 */
export function getFrameUrl(scene, frameIndex = 0, size = 'desktop') {
  if (!scene || scene.type !== 'sequence') {
    return '';
  }

  const {
    dir = '',
    frames = 1,
    start = 0,
    digits = 4,
    ext = 'webp',
    prefix = '',
    desktop = { folder: 'desktop' },
    mobile = { folder: 'mobile' },
  } = scene;

  // Clamp index within [0, frames - 1]
  const clampedIndex = Math.min(Math.max(0, frameIndex), Math.max(0, frames - 1));
  const frameNumber = start + clampedIndex;
  const padded = String(frameNumber).padStart(digits, '0');
  const sizeObj = size === 'mobile' ? mobile : desktop;
  const folder = sizeObj?.folder ? `${sizeObj.folder}/` : '';

  return `${dir}/${folder}${prefix}${padded}.${ext}`.replace(/\/+/g, '/');
}

/**
 * Normalizes manifest data into a consistent `{ [sceneId]: Scene }` map.
 * @param {unknown} raw
 * @returns {Record<string, object>}
 */
export function normalizeManifest(raw) {
  const result = ManifestSchema.safeParse(raw);
  if (!result.success) {
    return {};
  }

  const { scenes } = result.data;
  if (Array.isArray(scenes)) {
    const map = {};
    for (const item of scenes) {
      map[item.id] = item;
    }
    return map;
  }

  return scenes || {};
}

/**
 * Fetches and validates `/story/manifest.json` once.
 * Never throws: falls back to empty object / placeholder maps on failure.
 *
 * @returns {Promise<Record<string, object>>}
 */
export async function fetchManifest() {
  if (cachedManifestPromise) {
    return cachedManifestPromise;
  }

  cachedManifestPromise = (async () => {
    try {
      const response = await fetch('/story/manifest.json');
      if (!response.ok) {
        cachedManifestData = {};
        return cachedManifestData;
      }

      const json = await response.json();
      cachedManifestData = normalizeManifest(json);
      return cachedManifestData;
    } catch {
      // Missing file, offline or invalid JSON never throws
      cachedManifestData = {};
      return cachedManifestData;
    }
  })();

  return cachedManifestPromise;
}

/**
 * Returns a scene from the manifest if loaded, or safely returns
 * a generated placeholder description if missing or invalid.
 *
 * @param {string} sceneId
 * @param {Record<string, object>} [manifestMap]
 * @returns {object}
 */
export function getScene(sceneId, manifestMap = cachedManifestData) {
  if (manifestMap && manifestMap[sceneId]) {
    return manifestMap[sceneId];
  }
  return getPlaceholderScene(sceneId);
}

/**
 * Resets the in-memory cache for unit tests.
 */
export function clearManifestCache() {
  cachedManifestPromise = null;
  cachedManifestData = null;
}
