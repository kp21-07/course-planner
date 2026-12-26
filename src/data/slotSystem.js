// ============================================================
// IIT PALAKKAD SLOT SYSTEM (Jan - May 2027)
// Exact schedule from 00_Slot_system_Jan-May_2027.pdf
// ============================================================
import { ACTIVE_THEME } from '../theme.js';

export const MWF_TIMES = [
  '08:00–08:50',
  '09:00–09:50',
  '10:00–10:50',
  '11:00–11:50',
  '12:05–12:55',
  'LUNCH',
  '14:00–15:15',
  '15:30–16:45',
  '17:10–18:00'
];

export const TTH_TIMES = [
  '08:00–08:50',
  '09:00–10:15',
  '10:30–11:45',
  '12:00–12:50',
  'LUNCH',
  '14:00–15:15',
  '15:30–16:45',
  '17:10–18:00'
];

// Each row: day label, lecture cells, and lab cells with colSpan metadata.
export const MWF_ROWS = [
  {
    day: 'Mon',
    fullDay: 'Monday',
    lectures: ['A', 'B', 'C', 'D', 'H', 'LUNCH', 'I', 'J', 'R1'],
    labs: [
      { slot: null, span: 1 },
      { slot: 'PM1', span: 3, time: '09:00–11:45' },
      { slot: null, span: 1 },
      { slot: 'LUNCH', span: 1 },
      { slot: 'PA1', span: 2, time: '14:00–16:45' },
      { slot: null, span: 1 }
    ]
  },
  {
    day: 'Wed',
    fullDay: 'Wednesday',
    lectures: ['C', 'D', 'E', 'A', 'H', 'LUNCH', 'Q', 'R3', 'CMN-A / CMN-B'],
    labs: [
      { slot: null, span: 1 },
      { slot: 'PM3', span: 3, time: '09:00–11:45' },
      { slot: null, span: 1 },
      { slot: 'LUNCH', span: 1 },
      { slot: 'PA3', span: 2, time: '14:00–15:50', colSpan: 2 },
      { slot: 'EML', span: 1, label: 'EML', colSpan: 1 }
    ]
  },
  {
    day: 'Fri',
    fullDay: 'Friday',
    lectures: ['E', 'A', 'B', 'C', 'H', 'LUNCH', 'J', 'I', 'R5'],
    labs: [
      { slot: null, span: 1 },
      { slot: 'PM5', span: 3, time: '09:00–11:45' },
      { slot: null, span: 1 },
      { slot: 'LUNCH', span: 1 },
      { slot: 'PA5', span: 2, time: '14:00–16:45' },
      { slot: null, span: 1 }
    ]
  }
];

export const TTH_ROWS = [
  {
    day: 'Tue',
    fullDay: 'Tuesday',
    lectures: ['B', 'F', 'G', 'M', 'LUNCH', 'K', 'L', 'R2'],
    labs: [
      { slot: null, span: 1 },
      { slot: 'PM2', span: 2, time: '09:00–11:45' },
      { slot: null, span: 1 },
      { slot: 'LUNCH', span: 1 },
      { slot: 'PA2', span: 2, time: '14:00–16:45' },
      { slot: null, span: 1 }
    ]
  },
  {
    day: 'Thu',
    fullDay: 'Thursday',
    lectures: ['D', 'G', 'F', 'M', 'LUNCH', 'L', 'K', 'R4'],
    labs: [
      { slot: null, span: 1 },
      { slot: 'PM4', span: 2, time: '09:00–11:45' },
      { slot: null, span: 1 },
      { slot: 'LUNCH', span: 1 },
      { slot: 'PA4', span: 2, time: '14:00–16:45' },
      { slot: null, span: 1 }
    ]
  }
];

// Lab-to-lecture slot overlap map derived directly from the schedule above.
export const SLOT_OVERLAPS = {
  PM1: ['B', 'C', 'D'],
  PM2: ['F', 'G'],
  PM3: ['D', 'E', 'A'],
  PM4: ['G', 'F'],
  PM5: ['A', 'B', 'C'],
  PA1: ['I', 'J'],
  PA2: ['K', 'L'],
  PA3: ['Q', 'R3'],
  PA4: ['L', 'K'],
  PA5: ['J', 'I'],
  B: ['PM1'],
  C: ['PM1', 'PM5'],
  D: ['PM1', 'PM3'],
  E: ['PM3'],
  A: ['PM3', 'PM5'],
  F: ['PM2', 'PM4'],
  G: ['PM2', 'PM4'],
  I: ['PA1', 'PA5'],
  J: ['PA1', 'PA5'],
  K: ['PA2', 'PA4'],
  L: ['PA2', 'PA4'],
  Q: ['PA3'],
  R3: ['PA3']
};

const VALID_SLOT_TOKENS = new Set([
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'Q',
  'R1', 'R2', 'R3', 'R4', 'R5',
  'PM1', 'PM2', 'PM3', 'PM4', 'PM5',
  'PA1', 'PA2', 'PA3', 'PA4', 'PA5',
  'CMN-A', 'CMN-B', 'EML'
]);

/**
 * Splits a compound Excel slot string (e.g. "A+R2", "M + PA1 (Exam slot: I)",
 * "G (Tue) + PM4", "H (1pm - 1:50 pm)") into clean valid slot tokens.
 */
export function parseSlotTokens(slotStr) {
  if (!slotStr) return [];
  let s = String(slotStr).toUpperCase();
  // Remove "Exam slot: X", parenthetical notes, and bracketed day tags
  s = s.replace(/EXAM\s*SLOT\s*:?\s*[A-Z0-9-]+/g, ' ');
  s = s.replace(/\([^)]*\)/g, ' ');
  s = s.replace(/\[[^\]]*\]/g, ' ');
  s = s.trim();
  if (!s || s === '-' || s === '—') return [];

  const tokens = s
    .split(/[+,/\s&;]+/)
    .map((t) => t.trim())
    .filter((t) => VALID_SLOT_TOKENS.has(t));

  return Array.from(new Set(tokens));
}

/**
 * Returns all slot tokens that conflict with a given token (itself + overlapping lab/lecture slots).
 */
export function getConflictingTokens(token) {
  const upper = String(token || '').toUpperCase();
  return [upper, ...(SLOT_OVERLAPS[upper] || [])];
}

/**
 * Finds all courses in `courses` whose slot conflicts with `slotStr`.
 */
export function findSlotClashes(courses, slotStr) {
  const targetTokens = parseSlotTokens(slotStr);
  if (targetTokens.length === 0) return [];
  const clashSet = new Set();
  targetTokens.forEach((t) => {
    getConflictingTokens(t).forEach((c) => clashSet.add(c));
  });

  const hits = [];
  (courses || []).forEach((c) => {
    if (c.enabled === false) return;
    const cTokens = parseSlotTokens(c.slot);
    if (cTokens.some((ct) => clashSet.has(ct))) {
      hits.push(c);
    }
  });
  return hits;
}

// Theme-matched 8-color darker pastel palettes for timetable courses.
// Consistent IDs across themes so saved course colors adapt automatically.
const DEFAULT_PALETTE = [
  { id: 'amber', label: 'Amber', cell: 'bg-amber-200 text-slate-900', dot: 'bg-amber-300 border-amber-500' },
  { id: 'rose', label: 'Rose', cell: 'bg-rose-300/85 text-slate-900', dot: 'bg-rose-300 border-rose-500' },
  { id: 'emerald', label: 'Emerald', cell: 'bg-emerald-200 text-slate-900', dot: 'bg-emerald-300 border-emerald-500' },
  { id: 'purple', label: 'Lavender', cell: 'bg-purple-300/80 text-slate-900', dot: 'bg-purple-300 border-purple-500' },
  { id: 'sky', label: 'Sky', cell: 'bg-sky-300/80 text-slate-900', dot: 'bg-sky-300 border-sky-500' },
  { id: 'cyan', label: 'Mint', cell: 'bg-cyan-200 text-slate-900', dot: 'bg-cyan-300 border-cyan-500' },
  { id: 'orange', label: 'Peach', cell: 'bg-orange-200 text-slate-900', dot: 'bg-orange-300 border-orange-500' },
  { id: 'indigo', label: 'Periwinkle', cell: 'bg-indigo-200 text-slate-900', dot: 'bg-indigo-300 border-indigo-500' }
];

const WARM_PAPER_PALETTE = [
  { id: 'amber', label: 'Ochre', cell: 'bg-amber-200/95 text-slate-900', dot: 'bg-amber-300 border-amber-500' },
  { id: 'rose', label: 'Terracotta', cell: 'bg-orange-300/75 text-slate-900', dot: 'bg-orange-300 border-orange-500' },
  { id: 'emerald', label: 'Olive', cell: 'bg-lime-200/90 text-slate-900', dot: 'bg-lime-300 border-lime-500' },
  { id: 'purple', label: 'Dusty Rose', cell: 'bg-rose-200/95 text-slate-900', dot: 'bg-rose-300 border-rose-500' },
  { id: 'sky', label: 'Stone Blue', cell: 'bg-sky-200/85 text-slate-900', dot: 'bg-sky-300 border-sky-500' },
  { id: 'cyan', label: 'Sage', cell: 'bg-emerald-200/80 text-slate-900', dot: 'bg-emerald-300 border-emerald-500' },
  { id: 'orange', label: 'Caramel', cell: 'bg-yellow-200/90 text-slate-900', dot: 'bg-yellow-300 border-yellow-500' },
  { id: 'indigo', label: 'Plum', cell: 'bg-purple-200/85 text-slate-900', dot: 'bg-purple-300 border-purple-500' }
];

const FOREST_PALETTE = [
  { id: 'amber', label: 'Moss', cell: 'bg-lime-200/90 text-slate-900', dot: 'bg-lime-300 border-lime-500' },
  { id: 'rose', label: 'Clay', cell: 'bg-orange-200/90 text-slate-900', dot: 'bg-orange-300 border-orange-500' },
  { id: 'emerald', label: 'Fern', cell: 'bg-emerald-200/95 text-slate-900', dot: 'bg-emerald-300 border-emerald-500' },
  { id: 'purple', label: 'Heather', cell: 'bg-purple-200/80 text-slate-900', dot: 'bg-purple-300 border-purple-500' },
  { id: 'sky', label: 'Pond', cell: 'bg-teal-200/90 text-slate-900', dot: 'bg-teal-300 border-teal-500' },
  { id: 'cyan', label: 'Lichen', cell: 'bg-cyan-200/80 text-slate-900', dot: 'bg-cyan-300 border-cyan-500' },
  { id: 'orange', label: 'Acorn', cell: 'bg-amber-200/90 text-slate-900', dot: 'bg-amber-300 border-amber-500' },
  { id: 'indigo', label: 'Wild Berry', cell: 'bg-rose-200/85 text-slate-900', dot: 'bg-rose-300 border-rose-500' }
];

const COOL_BLUE_PALETTE = [
  { id: 'amber', label: 'Ice Blue', cell: 'bg-sky-200/95 text-slate-900', dot: 'bg-sky-300 border-sky-500' },
  { id: 'rose', label: 'Periwinkle', cell: 'bg-indigo-200/95 text-slate-900', dot: 'bg-indigo-300 border-indigo-500' },
  { id: 'emerald', label: 'Seafoam', cell: 'bg-teal-200/90 text-slate-900', dot: 'bg-teal-300 border-teal-500' },
  { id: 'purple', label: 'Wisteria', cell: 'bg-violet-200/95 text-slate-900', dot: 'bg-violet-300 border-violet-500' },
  { id: 'sky', label: 'Glacier', cell: 'bg-cyan-200/90 text-slate-900', dot: 'bg-cyan-300 border-cyan-500' },
  { id: 'cyan', label: 'Cerulean', cell: 'bg-blue-200/90 text-slate-900', dot: 'bg-blue-300 border-blue-500' },
  { id: 'orange', label: 'Soft Coral', cell: 'bg-rose-200/85 text-slate-900', dot: 'bg-rose-300 border-rose-500' },
  { id: 'indigo', label: 'Warm Sand', cell: 'bg-amber-200/80 text-slate-900', dot: 'bg-amber-300 border-amber-500' }
];

const SAND_PALETTE = [
  { id: 'amber', label: 'Wheat', cell: 'bg-amber-200/85 text-slate-900', dot: 'bg-amber-300 border-amber-500' },
  { id: 'rose', label: 'Clay Rose', cell: 'bg-rose-200/85 text-slate-900', dot: 'bg-rose-300 border-rose-500' },
  { id: 'emerald', label: 'Eucalyptus', cell: 'bg-emerald-200/75 text-slate-900', dot: 'bg-emerald-300 border-emerald-500' },
  { id: 'purple', label: 'Mauve', cell: 'bg-fuchsia-200/70 text-slate-900', dot: 'bg-fuchsia-300 border-fuchsia-500' },
  { id: 'sky', label: 'Slate Blue', cell: 'bg-sky-200/80 text-slate-900', dot: 'bg-sky-300 border-sky-500' },
  { id: 'cyan', label: 'Driftwood', cell: 'bg-stone-300/80 text-slate-900', dot: 'bg-stone-300 border-stone-500' },
  { id: 'orange', label: 'Apricot', cell: 'bg-orange-200/85 text-slate-900', dot: 'bg-orange-300 border-orange-500' },
  { id: 'indigo', label: 'Fig', cell: 'bg-purple-200/80 text-slate-900', dot: 'bg-purple-300 border-purple-500' }
];

const MOSS_PALETTE = [
  { id: 'amber', label: 'Linen Gold', cell: 'bg-yellow-200/85 text-slate-900', dot: 'bg-yellow-300 border-yellow-500' },
  { id: 'rose', label: 'Cedar', cell: 'bg-orange-200/85 text-slate-900', dot: 'bg-orange-300 border-orange-500' },
  { id: 'emerald', label: 'Pine', cell: 'bg-emerald-200/85 text-slate-900', dot: 'bg-emerald-300 border-emerald-500' },
  { id: 'purple', label: 'Thistle', cell: 'bg-purple-200/75 text-slate-900', dot: 'bg-purple-300 border-purple-500' },
  { id: 'sky', label: 'River', cell: 'bg-teal-200/80 text-slate-900', dot: 'bg-teal-300 border-teal-500' },
  { id: 'cyan', label: 'Sage Leaf', cell: 'bg-lime-200/85 text-slate-900', dot: 'bg-lime-300 border-lime-500' },
  { id: 'orange', label: 'Terracotta', cell: 'bg-rose-200/80 text-slate-900', dot: 'bg-rose-300 border-rose-500' },
  { id: 'indigo', label: 'Birch', cell: 'bg-stone-300/75 text-slate-900', dot: 'bg-stone-300 border-stone-500' }
];

const INDIGO_PALETTE = [
  { id: 'amber', label: 'Iris', cell: 'bg-indigo-200/95 text-slate-900', dot: 'bg-indigo-300 border-indigo-500' },
  { id: 'rose', label: 'Amethyst', cell: 'bg-violet-200/95 text-slate-900', dot: 'bg-violet-300 border-violet-500' },
  { id: 'emerald', label: 'Orchid', cell: 'bg-fuchsia-200/80 text-slate-900', dot: 'bg-fuchsia-300 border-fuchsia-500' },
  { id: 'purple', label: 'Cornflower', cell: 'bg-blue-200/90 text-slate-900', dot: 'bg-blue-300 border-blue-500' },
  { id: 'sky', label: 'Lagoon', cell: 'bg-sky-200/90 text-slate-900', dot: 'bg-sky-300 border-sky-500' },
  { id: 'cyan', label: 'Aqua', cell: 'bg-teal-200/80 text-slate-900', dot: 'bg-teal-300 border-teal-500' },
  { id: 'orange', label: 'Blush', cell: 'bg-pink-200/85 text-slate-900', dot: 'bg-pink-300 border-pink-500' },
  { id: 'indigo', label: 'Champagne', cell: 'bg-amber-200/75 text-slate-900', dot: 'bg-amber-300 border-amber-500' }
];

export const THEME_TIMETABLE_PALETTES = {
  slate: DEFAULT_PALETTE,
  paper: WARM_PAPER_PALETTE,
  'paper-light': WARM_PAPER_PALETTE,
  sage: FOREST_PALETTE,
  'green-light': FOREST_PALETTE,
  moss: MOSS_PALETTE,
  indigo: INDIGO_PALETTE,
  'blue-light': COOL_BLUE_PALETTE,
  sand: SAND_PALETTE,
  'sand-light': SAND_PALETTE
};

export const PASTEL_PALETTE =
  THEME_TIMETABLE_PALETTES[ACTIVE_THEME] || DEFAULT_PALETTE;

export function getTimetablePalette(theme) {
  return THEME_TIMETABLE_PALETTES[theme] || DEFAULT_PALETTE;
}

// Verbatim Tailwind print overrides so printed timetables always use the default slate palette.
export const PRINT_CELL_PALETTE = [
  'print:bg-amber-200 print:text-slate-900',
  'print:bg-rose-300/85 print:text-slate-900',
  'print:bg-emerald-200 print:text-slate-900',
  'print:bg-purple-300/80 print:text-slate-900',
  'print:bg-sky-300/80 print:text-slate-900',
  'print:bg-cyan-200 print:text-slate-900',
  'print:bg-orange-200 print:text-slate-900',
  'print:bg-indigo-200 print:text-slate-900'
];
