/**
 * Procedural media placeholders for SkillBridge landing story scenes.
 * Generates canvas frames and CSS gradients using official brand tokens
 * (ink, teal, sand, amber, leaf) so the UI scrubs and displays smoothly
 * even when real media files are absent.
 */

export const BRAND_COLORS = {
  ink: '#0B1F1D',
  teal: '#0F766E',
  tealSoft: '#CCFBF1',
  sand: '#FAF7F2',
  amber: '#F59E0B',
  leaf: '#16A34A',
  muted: '#6B7280',
  text: '#1F2937',
};

/**
 * Returns a CSS gradient string for loop videos or scene posters.
 * @param {string} sceneId
 * @param {'poster' | 'loop'} type
 * @param {string} [bg]
 * @returns {string}
 */
export function getPlaceholderGradient(sceneId = 's0', _type = 'poster', bg = BRAND_COLORS.ink) {
  const isDark = bg === BRAND_COLORS.ink || !bg.includes('FAF7F2');

  switch (sceneId) {
    case 's2': // 100 SkillCoins (Amber theme)
      return isDark
        ? 'radial-gradient(ellipse at 50% 40%, rgba(245, 158, 11, 0.45) 0%, #0B1F1D 70%)'
        : 'radial-gradient(ellipse at 50% 40%, rgba(245, 158, 11, 0.35) 0%, #FAF7F2 70%)';
    case 's5': // Work and streak (afternoon to evening dark twilight theme)
      return 'linear-gradient(145deg, #071715 0%, #0B2421 50%, #0F3D38 100%)';
    case 's7': // Impact Passport (Leaf theme)
      return isDark
        ? 'linear-gradient(135deg, #0B1F1D 0%, #16A34A 50%, #0F766E 100%)'
        : 'linear-gradient(135deg, #FAF7F2 0%, #CCFBF1 50%, #16A34A 100%)';
    case 's1':
    case 's3':
    case 's9': // Light themed scenes
      return 'linear-gradient(145deg, #FAF7F2 0%, #CCFBF1 45%, #0F766E 100%)';
    default: // Dark themed scenes (s0, s4, s6, s8)
      return 'linear-gradient(145deg, #0B1F1D 0%, #0F766E 55%, #14B8A6 100%)';
  }
}

/**
 * Generates a default placeholder scene definition matching the manifest schema.
 * @param {string} sceneId
 * @param {'sequence' | 'loop'} [type]
 * @returns {object}
 */
export function getPlaceholderScene(sceneId = 's0', type = 'sequence') {
  const isLight = ['s1', 's3', 's9'].includes(sceneId);
  const bg = isLight ? BRAND_COLORS.sand : BRAND_COLORS.ink;

  if (type === 'loop' || sceneId === 's2' || sceneId === 's0') {
    return {
      type: 'loop',
      mp4: `/story/${sceneId}/loop.mp4`,
      webm: `/story/${sceneId}/loop.webm`,
      poster: `/story/${sceneId}/poster.webp`,
      focal: [0.5, 0.5],
      alt: `SkillBridge scene ${sceneId} (placeholder loop)`,
      bg,
      isPlaceholder: true,
    };
  }

  return {
    type: 'sequence',
    dir: `/story/${sceneId}`,
    frames: 60,
    start: 0,
    digits: 4,
    ext: 'webp',
    desktop: { folder: 'desktop', width: 1920, height: 1080 },
    mobile: { folder: 'mobile', width: 768, height: 1024 },
    poster: `/story/${sceneId}/poster.webp`,
    focal: [0.5, 0.5],
    alt: `SkillBridge scene ${sceneId} (placeholder sequence)`,
    bg,
    isPlaceholder: true,
  };
}

/**
 * Draws a procedural brand-gradient frame with an animated horizon and bridge curve
 * directly onto a 2D canvas context.
 * In development, adds a corner badge displaying scene ID, frame count and progress percentage.
 *
 * @param {HTMLCanvasElement | CanvasRenderingContext2D} target
 * @param {object} options
 * @param {string} [options.sceneId]
 * @param {number} [options.frameIndex]
 * @param {number} [options.totalFrames]
 * @param {number} [options.width]
 * @param {number} [options.height]
 * @param {string} [options.bg]
 * @param {boolean} [options.isDev]
 */
export function drawPlaceholderFrame(target, options = {}) {
  if (!target) return;

  const ctx = typeof target.getContext === 'function' ? target.getContext('2d') : target;
  if (!ctx) return;

  const {
    sceneId = 's0',
    frameIndex = 0,
    totalFrames = 60,
    width = ctx.canvas ? ctx.canvas.width : 1920,
    height = ctx.canvas ? ctx.canvas.height : 1080,
    bg = BRAND_COLORS.ink,
    isDev = typeof process !== 'undefined'
      ? process.env?.NODE_ENV !== 'production'
      : (import.meta.env ? Boolean(import.meta.env.DEV) : true),
  } = options;

  const t = totalFrames > 1 ? Math.min(1, Math.max(0, frameIndex / (totalFrames - 1))) : 0;
  const isLight = bg === BRAND_COLORS.sand || bg.toLowerCase() === '#faf7f2';
  const isWorkScene = sceneId === 's5' || sceneId === 'work';
  const isPassportScene = sceneId === 's7' || sceneId === 'passport';

  // 1. Draw base sky gradient (shifts angle and focal point as t advances)
  const gradAngleX = width * (0.3 + 0.4 * t);
  const gradAngleY = height * (0.2 + 0.3 * Math.sin(t * Math.PI));
  const skyGrad = ctx.createRadialGradient(gradAngleX, gradAngleY, 20, width * 0.5, height * 0.5, Math.max(width, height));

  if (isWorkScene) {
    // S5 Work: afternoon to evening twilight shift, always maintaining deep dark ink background
    const afternoonTeal = `rgba(13, 56, 51, ${1 - 0.4 * t})`;
    const duskInk = `rgba(11, 31, 29, ${0.9 + 0.1 * t})`;
    skyGrad.addColorStop(0, afternoonTeal);
    skyGrad.addColorStop(0.45, duskInk);
    skyGrad.addColorStop(1, '#040E0D');
  } else if (isLight) {
    skyGrad.addColorStop(0, '#CCFBF1');
    skyGrad.addColorStop(0.5, '#FAF7F2');
    skyGrad.addColorStop(1, '#E5E7EB');
  } else {
    skyGrad.addColorStop(0, '#0F766E');
    skyGrad.addColorStop(0.4, '#0B1F1D');
    skyGrad.addColorStop(1, '#051110');
  }

  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Horizon line & ground hill that shifts dynamically with progress
  const horizonY = height * (0.60 + 0.08 * (t - 0.5));
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.bezierCurveTo(
    width * 0.3,
    horizonY - 35 * Math.cos(t * Math.PI),
    width * 0.7,
    horizonY + 35 * Math.sin(t * Math.PI),
    width,
    horizonY + 15 * (t - 0.5)
  );
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();

  ctx.fillStyle = isWorkScene ? '#061816' : (isLight ? '#0F766E' : '#0B2A27');
  ctx.fill();

  // 3. Stylized "Skill Bridge" arch connecting left to right across the horizon
  // For WorkScene, lower its opacity and position it lower so it never crosses the text area
  const bridgeProgress = Math.min(1, t * 1.2);
  const archStart = width * 0.15;
  const archEnd = width * (0.15 + 0.7 * bridgeProgress);
  const archHeightMultiplier = isWorkScene ? 0.08 : (isPassportScene ? 0.12 : 0.22);
  const archPeak = horizonY - height * archHeightMultiplier * Math.sin(Math.min(1, t * 1.1) * Math.PI);

  ctx.beginPath();
  ctx.moveTo(archStart, horizonY);
  ctx.quadraticCurveTo((archStart + archEnd) / 2, archPeak, archEnd, horizonY);
  ctx.lineWidth = Math.max(2, Math.round(width * (isWorkScene ? 0.002 : 0.004)));
  ctx.strokeStyle = isWorkScene
    ? 'rgba(20, 184, 166, 0.20)'
    : (isLight ? '#16A34A' : '#14B8A6');
  ctx.stroke();

  // Moving golden "pulse" representing skill progression along the bridge
  const pulseX = archStart + (archEnd - archStart) * t;
  const pulseY = horizonY + (archPeak - horizonY) * 4 * t * (1 - t);

  ctx.beginPath();
  ctx.arc(pulseX, pulseY, Math.max(isWorkScene ? 4 : 6, Math.round(width * (isWorkScene ? 0.005 : 0.008))), 0, Math.PI * 2);
  ctx.fillStyle = isWorkScene ? 'rgba(245, 158, 11, 0.35)' : (isPassportScene ? 'rgba(245, 158, 11, 0.2)' : BRAND_COLORS.amber);
  if (!isWorkScene && !isPassportScene) {
    ctx.shadowColor = BRAND_COLORS.amber;
    ctx.shadowBlur = 15;
  }
  ctx.fill();
  ctx.shadowBlur = 0; // reset shadow

  // 4. In development only: HUD badge in bottom corner
  if (!import.meta.env?.PROD && isDev) {
    const badgeText = `${sceneId.toUpperCase()} • Frame ${frameIndex + 1}/${totalFrames} (${Math.round(t * 100)}%)`;
    ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    const textMetrics = ctx.measureText(badgeText);
    const badgeW = textMetrics.width + 24;
    const badgeH = 28;
    const badgeX = 16;
    const badgeY = height - badgeH - 16;

    // Badge pill background
    ctx.fillStyle = 'rgba(11, 31, 29, 0.85)';
    ctx.beginPath();
    ctx.roundRect
      ? ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 14)
      : ctx.rect(badgeX, badgeY, badgeW, badgeH);
    ctx.fill();

    // Badge border
    ctx.strokeStyle = 'rgba(204, 251, 241, 0.3)';
    ctx.stroke();

    // Badge text
    ctx.fillStyle = '#CCFBF1';
    ctx.fillText(badgeText, badgeX + 12, badgeY + 18);
  }
}
