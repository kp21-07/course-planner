// ============================================================
// CONSTANTS, DEFAULT GRADE SCALE & SETTINGS
// ============================================================
export const STORAGE_KEY = 'course_plan_data_v1';
export const LEGACY_STORAGE_KEY = 'parjanya_academic_os_v7';

export const GRADE_POINTS = {
  S: 10,
  A: 9,
  B: 8,
  C: 7,
  D: 6,
  E: 4,
  N: 0,
  Y: null // Pass/Fail (e.g. NPTEL) - excluded from CGPA, included in earned credits
};

export const GRADE_CUTOFFS = {
  S: 85,
  A: 75,
  B: 65,
  C: 55,
  D: 45,
  E: 35
};

export const GRADE_STYLES = {
  S: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  A: 'bg-sky-50 text-sky-700 border-sky-200',
  B: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  C: 'bg-amber-50 text-amber-700 border-amber-200',
  D: 'bg-orange-50 text-orange-700 border-orange-200',
  E: 'bg-orange-100 text-orange-800 border-orange-300',
  N: 'bg-rose-50 text-rose-700 border-rose-200',
  Y: 'bg-slate-100 text-slate-700 border-slate-300'
};

export const CATEGORIES = [
  { code: 'IC', name: 'Institute Core', target: 42 },
  { code: 'PMC', name: 'Program Major Core', target: 44 },
  { code: 'PME', name: 'Program Major Elective', target: 19 },
  { code: 'PMEH', name: 'Program Major Elective (Honors)', target: 12 },
  { code: 'HSE', name: 'Humanities & Social Sciences', target: 9 },
  { code: 'SME', name: 'Sciences & Math Elective', target: 6 },
  { code: 'OE', name: 'Open Elective', target: 15 },
  { code: 'PC', name: 'Project', target: 9 }
];

export const BRANCHES = ['CSE', 'DS', 'EE', 'ME', 'CE', 'MME'];

export const DEFAULT_SETTINGS = {
  gradePoints: { ...GRADE_POINTS },
  gradeCutoffs: { ...GRADE_CUTOFFS },
  defaultTargetGrade: 'A',
  categories: CATEGORIES.map((c) => ({ ...c }))
};

export const ROMAN_NUMERALS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'
];
