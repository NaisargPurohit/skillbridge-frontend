/**
 * Student Profile API Adapter
 *
 * Normalizes student profile responses from the real API (and MSW mocks)
 * into a safe, predictable UI shape, and serializes form state back into
 * the backend contract payload for PUT /api/students/me.
 */

export function toProfileStringArray(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()))
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function normalizeStudentProfile(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const nestedUser = src.user && typeof src.user === 'object' ? src.user : {};

  const skills = Array.isArray(src.skills)
    ? src.skills
        .filter((s) => s && typeof s === 'object' && typeof (s.name ?? s.skill) === 'string' && (s.name ?? s.skill).trim())
        .map((s) => {
          const skillName = (s.name ?? s.skill).trim();
          return {
            ...s,
            name: skillName,
            skill: skillName,
            level: Number.isFinite(Number(s.level))
              ? Math.min(5, Math.max(1, Math.round(Number(s.level))))
              : 1,
          };
        })
    : [];

  const interests = toProfileStringArray(src.interests);

  const sdgInterests = Array.isArray(src.sdgInterests)
    ? src.sdgInterests
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 17)
    : [];

  const parsedHours = Number(src.weeklyHours);
  const weeklyHours = Number.isFinite(parsedHours)
    ? Math.min(40, Math.max(0, parsedHours))
    : 0;

  const links = Array.isArray(src.links)
    ? src.links
        .map((l) => {
          if (typeof l === 'string') return l.trim();
          if (l && typeof l === 'object' && typeof l.url === 'string') return l.url.trim();
          return '';
        })
        .filter(Boolean)
    : [];

  const hideFromSearch = Boolean(
    src.hidden ?? src.hideFromSearch ?? nestedUser.hidden
  );

  const passportPublic =
    src.passportVisible !== undefined
      ? Boolean(src.passportVisible)
      : src.passportPublic !== undefined
        ? Boolean(src.passportPublic)
        : false;

  return {
    ...src,
    bio: typeof src.bio === 'string' ? src.bio : '',
    skills,
    interests,
    interestsText: interests.join(', '),
    sdgInterests,
    weeklyHours,
    links,
    hideFromSearch,
    passportPublic,
    name:
      typeof src.name === 'string'
        ? src.name
        : typeof nestedUser.name === 'string'
          ? nestedUser.name
          : '',
    email:
      typeof src.email === 'string'
        ? src.email
        : typeof nestedUser.email === 'string'
          ? nestedUser.email
          : '',
    college:
      typeof src.college === 'string'
        ? src.college
        : typeof nestedUser.college === 'string'
          ? nestedUser.college
          : '',
    avatarUrl:
      typeof src.avatarUrl === 'string'
        ? src.avatarUrl
        : typeof nestedUser.avatarUrl === 'string'
          ? nestedUser.avatarUrl
          : '',
  };
}

export function toStudentProfilePayload(formData) {
  const src = formData && typeof formData === 'object' ? formData : {};
  const parsedHours = Number(src.weeklyHours);

  return {
    bio: typeof src.bio === 'string' ? src.bio.trim() : '',
    skills: (Array.isArray(src.skills) ? src.skills : [])
      .filter((s) => s && typeof s === 'object' && typeof (s.name ?? s.skill) === 'string' && (s.name ?? s.skill).trim())
      .map((s) => ({
        name: (s.name ?? s.skill).trim(),
        level: Number.isFinite(Number(s.level))
          ? Math.min(5, Math.max(1, Math.round(Number(s.level))))
          : 1,
      })),
    interests: toProfileStringArray(src.interests)
      .slice(0, 10)
      .map((item) => item.slice(0, 100)),
    sdgInterests: (Array.isArray(src.sdgInterests) ? src.sdgInterests : [])
      .map((n) => Number(n))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 17),
    weeklyHours: Number.isFinite(parsedHours)
      ? Math.min(40, Math.max(0, Math.round(parsedHours)))
      : 0,
    links: (Array.isArray(src.links) ? src.links : [])
      .map((l) => {
        if (typeof l === 'string') {
          const url = l.trim();
          if (!url) return null;
          let label = 'Link';
          try {
            label = new URL(url).hostname.replace(/^www\./, '') || 'Link';
          } catch {
            label = 'Link';
          }
          return { label, url };
        }
        if (l && typeof l === 'object' && l.url) {
          return {
            label: String(l.label || 'Link').trim(),
            url: String(l.url).trim(),
          };
        }
        return null;
      })
      .filter(Boolean),
  };
}
