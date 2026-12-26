import { GRADE_POINTS, GRADE_CUTOFFS } from '../constants.js';

// Check if a course is Pass/Fail (NPTEL)
export function isNptelCourse(course) {
  return (
    Boolean(course.isPassFail) ||
    (course.title || '').toLowerCase().includes('nptel') ||
    (course.code || '').toLowerCase().includes('nptel')
  );
}

// Calculate SGPA for a list of courses (ignoring disabled & P/F courses)
export function calcSGPA(courses, gradePoints = GRADE_POINTS) {
  let pts = 0;
  let cr = 0;
  courses.forEach((c) => {
    if (c.enabled === false) return;
    if (isNptelCourse(c) || c.grade === 'Y') return;
    const gp = gradePoints[c.grade];
    if (gp !== undefined && gp !== null && c.grade !== 'N') {
      pts += gp * Number(c.credits || 0);
      cr += Number(c.credits || 0);
    }
  });
  return cr > 0 ? pts / cr : 0;
}

// Calculate total weighted percentage from marks components
export function calcWeightedTotal(components) {
  if (!components || components.length === 0) return 0;
  return components.reduce((sum, item) => {
    const score = Number(item.score || 0);
    const total = Number(item.total || 0);
    const weight = Number(item.weight || 0);
    if (total <= 0) return sum;
    return sum + (score / total) * weight;
  }, 0);
}

// Sum total weight percentages for a list of components
export function calcTotalWeight(components) {
  if (!components || components.length === 0) return 0;
  return components.reduce((sum, item) => sum + Number(item.weight || 0), 0);
}

// Estimate letter grade from weighted score percentage
export function estimateGrade(score, cutoffs = GRADE_CUTOFFS) {
  if (score >= (cutoffs.S ?? 85)) return 'S';
  if (score >= (cutoffs.A ?? 75)) return 'A';
  if (score >= (cutoffs.B ?? 65)) return 'B';
  if (score >= (cutoffs.C ?? 55)) return 'C';
  if (score >= (cutoffs.D ?? 45)) return 'D';
  if (score >= (cutoffs.E ?? 35)) return 'E';
  return 'N';
}

// Calculate required % on remaining (predicted) components to reach a target grade
export function calcNeededPercent(components, targetCutoff) {
  const givenWeighted = components
    .filter((m) => m.status !== 'pred' && Number(m.total) > 0)
    .reduce((sum, m) => sum + (Number(m.score || 0) / Number(m.total)) * Number(m.weight || 0), 0);
  const predWeight = components
    .filter((m) => m.status === 'pred')
    .reduce((sum, m) => sum + Number(m.weight || 0), 0);

  if (predWeight <= 0) {
    return { status: 'no_pred', givenWeighted, predWeight: 0, neededPct: null };
  }
  const remainingNeeded = targetCutoff - givenWeighted;
  const neededPct = (remainingNeeded / predWeight) * 100;
  return {
    status: neededPct <= 0 ? 'secured' : neededPct > 100 ? 'impossible' : 'reachable',
    givenWeighted,
    predWeight,
    neededPct
  };
}

/**
 * Computes running predicted CGPA across all semesters (enabled + draft),
 * including every ticked course (c.enabled !== false).
 * When a category's graded credits exceed its target, only the highest-graded
 * credits up to that category target are counted toward predicted CGPA.
 */
export function calcPredictedCGPABySem(semesters = [], categories = [], gradePoints = GRADE_POINTS) {
  const targetByCat = {};
  (categories || []).forEach((cat) => {
    targetByCat[cat.code] = Number(cat.target || 0);
  });

  const predCgpaBySemId = {};
  const cumulativeByCat = {};
  let hasCappedCategory = false;

  semesters.forEach((sem) => {
    (sem.courses || []).forEach((c) => {
      if (c.enabled === false) return;
      if (isNptelCourse(c) || c.grade === 'Y' || c.grade === 'N') return;
      const gp = gradePoints[c.grade];
      const cr = Number(c.credits || 0);
      if (gp === undefined || gp === null || cr <= 0) return;
      const cat = c.category || '_OTHER';
      if (!cumulativeByCat[cat]) cumulativeByCat[cat] = [];
      cumulativeByCat[cat].push({ gp, cr });
    });

    let totalPts = 0;
    let totalCr = 0;
    Object.entries(cumulativeByCat).forEach(([cat, items]) => {
      const target = targetByCat[cat];
      const catCr = items.reduce((s, x) => s + x.cr, 0);
      if (target > 0 && catCr > target) {
        hasCappedCategory = true;
        const sorted = [...items].sort((a, b) => b.gp - a.gp);
        let remaining = target;
        for (const item of sorted) {
          if (remaining <= 0) break;
          const take = Math.min(item.cr, remaining);
          totalPts += item.gp * take;
          totalCr += take;
          remaining -= take;
        }
      } else {
        items.forEach((item) => {
          totalPts += item.gp * item.cr;
          totalCr += item.cr;
        });
      }
    });

    if (totalCr > 0) {
      predCgpaBySemId[sem.id] = totalPts / totalCr;
    }
  });

  return { predCgpaBySemId, hasCappedCategory };
}
