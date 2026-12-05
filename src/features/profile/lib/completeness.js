/**
 * Profile Completeness Calculator & Missing Item Explainer
 */

/**
 * Calculates profile completeness percentage and specific missing requirements.
 *
 * @param {Object} profile
 * @returns {{ percentage: number, missingItems: Array<{ id: string, label: string, tip: string, points: number }>, isComplete: boolean }}
 */
export function calculateProfileCompleteness(profile = {}) {
  let score = 0;
  const missingItems = [];

  // 1. Bio (20 points): at least 20 characters
  const bio = typeof profile?.bio === 'string' ? profile.bio.trim() : '';
  if (bio.length >= 20) {
    score += 20;
  } else {
    missingItems.push({
      id: 'bio',
      label: 'Add a bio (at least 20 characters)',
      tip: 'Tell campus organisations about your background, interests, and goals (+20%).',
      points: 20,
    });
  }

  // 2. Skills (up to 30 points, 10 per skill up to 3)
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const skillsCount = skills.length;
  const skillsScore = Math.min(3, skillsCount) * 10;
  score += skillsScore;

  if (skillsCount < 3) {
    const needed = 3 - skillsCount;
    const remainingPoints = needed * 10;
    missingItems.push({
      id: 'skills',
      label: `Add ${needed} more skill${needed > 1 ? 's' : ''}`,
      tip: `Add ${needed} more skill${needed > 1 ? 's' : ''} to highlight your capabilities (+${remainingPoints}%).`,
      points: remainingPoints,
    });
  }

  // 3. Interests (15 points) - supports both API string[] and form comma-separated string
  const rawInterests = profile?.interests;
  const hasInterests = Array.isArray(rawInterests)
    ? rawInterests.some((item) => typeof item === 'string' && item.trim().length > 0)
    : typeof rawInterests === 'string'
      ? rawInterests.trim().length >= 3
      : false;
  if (hasInterests) {
    score += 15;
  } else {
    missingItems.push({
      id: 'interests',
      label: 'Add your topic interests',
      tip: 'Share topic areas like climate, data, or design to improve task matching (+15%).',
      points: 15,
    });
  }

  // 4. SDG Interests (15 points)
  const sdgs = Array.isArray(profile.sdgInterests) ? profile.sdgInterests : [];
  if (sdgs.length > 0) {
    score += 15;
  } else {
    missingItems.push({
      id: 'sdgInterests',
      label: 'Select at least 1 UN SDG focus',
      tip: 'Pick UN Sustainable Development Goals you care about (+15%).',
      points: 15,
    });
  }

  // 5. Weekly Hours (10 points)
  const hours = Number(profile.weeklyHours) || 0;
  if (hours > 0) {
    score += 10;
  } else {
    missingItems.push({
      id: 'weeklyHours',
      label: 'Set your weekly hours availability',
      tip: 'Indicate how many hours a week you can commit to micro-tasks (+10%).',
      points: 10,
    });
  }

  // 6. External Links (10 points)
  const links = Array.isArray(profile.links) ? profile.links.filter(Boolean) : [];
  if (links.length > 0) {
    score += 10;
  } else {
    missingItems.push({
      id: 'links',
      label: 'Add at least 1 portfolio or social link',
      tip: 'Add a GitHub, LinkedIn, or portfolio link (+10%).',
      points: 10,
    });
  }

  const finalScore = Math.min(100, Math.max(0, score));

  return {
    percentage: finalScore,
    missingItems,
    isComplete: finalScore === 100,
  };
}

