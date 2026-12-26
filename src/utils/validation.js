import { DEFAULT_SETTINGS, BRANCHES } from '../constants.js';
import { ACTIVE_THEME, THEMES } from '../theme.js';

/**
 * Validates an imported backup JSON object.
 * Returns { valid: true, data } or { valid: false, error }.
 */
export function validateBackupJSON(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Backup file must contain a JSON object.' };
  }

  if (!raw.plans || typeof raw.plans !== 'object' || Array.isArray(raw.plans)) {
    return { valid: false, error: 'Missing or invalid "plans" field.' };
  }

  const planEntries = Object.entries(raw.plans);
  if (planEntries.length === 0) {
    return { valid: false, error: 'Backup contains no tracks/plans.' };
  }

  for (const [key, plan] of planEntries) {
    if (!plan || typeof plan !== 'object' || !Array.isArray(plan.semesters)) {
      return { valid: false, error: `Plan "${key}" is missing a valid semesters array.` };
    }
    for (const sem of plan.semesters) {
      if (!sem || typeof sem !== 'object' || !sem.id || !Array.isArray(sem.courses)) {
        return { valid: false, error: `Invalid semester entry inside plan "${key}".` };
      }
      for (const course of sem.courses) {
        if (!course || typeof course !== 'object' || !course.id) {
          return { valid: false, error: `Invalid course entry in "${sem.name || sem.id}".` };
        }
        const cr = Number(course.credits);
        if (course.credits !== undefined && (!Number.isFinite(cr) || cr < 0)) {
          return { valid: false, error: `Invalid credits value in "${course.title || course.id}".` };
        }
      }
    }
  }

  if (raw.marks !== undefined && (typeof raw.marks !== 'object' || raw.marks === null || Array.isArray(raw.marks))) {
    return { valid: false, error: 'Invalid "marks" field; expected an object.' };
  }

  if (raw.catalog !== undefined && !Array.isArray(raw.catalog)) {
    return { valid: false, error: 'Invalid "catalog" field; expected an array.' };
  }

  const activePlanId =
    raw.activePlanId && raw.plans[raw.activePlanId]
      ? raw.activePlanId
      : Object.keys(raw.plans)[0];

  const settings = normalizeSettings(raw.settings);

  return {
    valid: true,
    data: {
      plans: raw.plans,
      activePlanId,
      marks: raw.marks || {},
      catalog: raw.catalog || [],
      userBranch:
        typeof raw.userBranch === 'string' && BRANCHES.includes(raw.userBranch)
          ? raw.userBranch
          : 'CSE',
      theme:
        typeof raw.theme === 'string' && Object.hasOwn(THEMES, raw.theme)
          ? raw.theme
          : ACTIVE_THEME,
      settings
    }
  };
}

export function normalizeSettings(raw) {
  const validTargetGrades = ['S', 'A', 'B', 'C', 'D', 'E'];
  if (!raw || typeof raw !== 'object') {
    return {
      gradePoints: { ...DEFAULT_SETTINGS.gradePoints },
      gradeCutoffs: { ...DEFAULT_SETTINGS.gradeCutoffs },
      defaultTargetGrade: DEFAULT_SETTINGS.defaultTargetGrade,
      categories: DEFAULT_SETTINGS.categories.map((c) => ({ ...c }))
    };
  }
  const gradePoints = { ...DEFAULT_SETTINGS.gradePoints, ...(raw.gradePoints || {}) };
  const gradeCutoffs = { ...DEFAULT_SETTINGS.gradeCutoffs, ...(raw.gradeCutoffs || {}) };
  const defaultTargetGrade =
    typeof raw.defaultTargetGrade === 'string' && validTargetGrades.includes(raw.defaultTargetGrade)
      ? raw.defaultTargetGrade
      : DEFAULT_SETTINGS.defaultTargetGrade;
  const categories =
    Array.isArray(raw.categories) && raw.categories.length > 0
      ? raw.categories.map((c) => ({
          code: String(c.code || '').trim(),
          name: String(c.name || '').trim(),
          target: Math.max(0, Number(c.target || 0))
        })).filter((c) => c.code)
      : DEFAULT_SETTINGS.categories.map((c) => ({ ...c }));

  // Ensure newly added default categories (like PMEH) exist for older saved backups.
  const hasPmeh = categories.some((c) => c.code === 'PMEH');
  if (!hasPmeh) {
    const pmehDefault = DEFAULT_SETTINGS.categories.find((c) => c.code === 'PMEH');
    if (pmehDefault) {
      const pmeIdx = categories.findIndex((c) => c.code === 'PME');
      if (pmeIdx >= 0) {
        categories.splice(pmeIdx + 1, 0, { ...pmehDefault });
      } else {
        categories.push({ ...pmehDefault });
      }
    }
  }

  return { gradePoints, gradeCutoffs, defaultTargetGrade, categories };
}
