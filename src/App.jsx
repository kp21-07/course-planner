import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Calculator,
  LayoutDashboard,
  ListChecks,
  GitCompareArrows,
  Calendar
} from 'lucide-react';
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  DEFAULT_SETTINGS,
  ROMAN_NUMERALS
} from './constants';
import { INITIAL_PLANS, INITIAL_MARKS } from './data/initialData';
import BUILTIN_CATALOG from './data/courseCatalog.json';
import {
  isNptelCourse,
  calcSGPA,
  calcPredictedCGPABySem
} from './utils/grades';
import { validateBackupJSON, normalizeSettings } from './utils/validation';
import { loadXLSX, parseCourseSheet } from './utils/excel';
import CoursePlanTab from './components/CoursePlanTab';
import AddCourseView from './components/AddCourseView';
import MarksSheetTab from './components/MarksSheetTab';
import TimetableTab from './components/TimetableGrid';
import {
  NewTrackModal,
  RenameTrackModal,
  SheetPickerModal,
  ConfirmModal,
  SettingsModal
} from './components/Modals';
import CompareTracksModal from './components/CompareTracksModal';
import PrintableTranscript from './components/PrintableTranscript';
import ProfileMenu from './components/ProfileMenu';
import { ACTIVE_THEME } from './theme';

const OverviewTab = lazy(() => import('./components/OverviewTab'));

function loadInitialState() {
  const defaults = {
    plans: INITIAL_PLANS,
    activePlanId: 'main',
    marks: INITIAL_MARKS,
    catalog: [],
    userBranch: 'CSE',
    theme: ACTIVE_THEME,
    settings: {
      gradePoints: { ...DEFAULT_SETTINGS.gradePoints },
      gradeCutoffs: { ...DEFAULT_SETTINGS.gradeCutoffs },
      defaultTargetGrade: DEFAULT_SETTINGS.defaultTargetGrade,
      categories: DEFAULT_SETTINGS.categories.map((c) => ({ ...c }))
    }
  };
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const result = validateBackupJSON(parsed);
    if (result.valid) return result.data;
    console.warn('Ignored invalid localStorage state:', result.error);
  } catch (e) {
    console.error('Failed to load saved data', e);
  }
  return defaults;
}

function getDefaultSemId(semesters = []) {
  const drafts = semesters.filter((s) => !s.enabled);
  if (drafts.length > 0) return drafts[0].id;
  return semesters[semesters.length - 1]?.id || 'sem1';
}

export default function App() {
  const [initial] = useState(loadInitialState);

  const [plans, setPlans] = useState(initial.plans);
  const [activePlanId, setActivePlanId] = useState(initial.activePlanId);
  const [marks, setMarks] = useState(initial.marks);
  const [catalog, setCatalog] = useState(initial.catalog);
  const [userBranch, setUserBranch] = useState(initial.userBranch);
  const [theme, setTheme] = useState(initial.theme || ACTIVE_THEME);
  const [settings, setSettings] = useState(() => normalizeSettings(initial.settings));

  const [activeTab, setActiveTab] = useState('overview'); // overview | planner | marks
  const [marksSemId, setMarksSemId] = useState(() =>
    getDefaultSemId(initial.plans[initial.activePlanId]?.semesters || [])
  );
  const [timetableSemId, setTimetableSemId] = useState(() =>
    getDefaultSemId(initial.plans[initial.activePlanId]?.semesters || [])
  );
  const [focusedSemId, setFocusedSemId] = useState(null);
  const [poolSearch, setPoolSearch] = useState('');
  const [poolCategory, setPoolCategory] = useState('ALL'); // ALL | PME | OE | HSE | SME
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Modals
  const [showNewTrack, setShowNewTrack] = useState(false);
  const [newTrackName, setNewTrackName] = useState('');
  const [cloneCurrent, setCloneCurrent] = useState(true);
  const [newTrackHonors, setNewTrackHonors] = useState(false);
  const [showRenameTrack, setShowRenameTrack] = useState(false);
  const [renameTrackName, setRenameTrackName] = useState('');
  const [renameTrackHonors, setRenameTrackHonors] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [confirmState, setConfirmState] = useState(null);

  // Pool forms & Excel sheet picker
  const [poolForm, setPoolForm] = useState({
    code: '',
    title: '',
    credits: 3,
    ltpc: '3-0-0-3',
    slot: '-',
    room: '',
    instructor: '',
    term: 'Odd'
  });
  const [showPoolForm, setShowPoolForm] = useState(false);
  const [sheetPicker, setSheetPicker] = useState(null);

  const [manualCourse, setManualCourse] = useState({
    code: '',
    title: '',
    category: 'OE',
    ltpc: '3-0-0-3',
    credits: 3,
    slot: '',
    room: '',
    grade: 'S'
  });

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Apply active theme to <html>
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ plans, activePlanId, marks, catalog, userBranch, theme, settings })
      );
    } catch (e) {
      console.error('Failed to save data', e);
    }
  }, [plans, activePlanId, marks, catalog, userBranch, theme, settings]);

  const activePlan = plans[activePlanId] || Object.values(plans)[0];
  const { gradePoints, gradeCutoffs, categories } = settings;
  const effectiveCategories = useMemo(
    () => (activePlan?.honors ? categories : categories.filter((c) => c.code !== 'PMEH')),
    [activePlan?.honors, categories]
  );

  // Derived metrics
  const metrics = useMemo(() => {
    let totalPts = 0;
    let totalGradedCr = 0;
    let totalEarnedCr = 0;
    let gradedSemCount = 0;
    const catCredits = {};
    categories.forEach((c) => {
      catCredits[c.code] = 0;
    });

    const trend = [];
    const cumCgpaBySemId = {};
    (activePlan?.semesters || []).forEach((sem) => {
      const sgpa = calcSGPA(sem.courses, gradePoints);
      if (sem.enabled) {
        let semHasGraded = false;
        sem.courses.forEach((c) => {
          if (c.enabled === false) return;
          const cr = Number(c.credits || 0);
          if (c.grade === 'Y') {
            totalEarnedCr += cr;
            if (catCredits[c.category] !== undefined) catCredits[c.category] += cr;
            return;
          }
          if (c.grade === 'N') return;
          const gp = gradePoints[c.grade];
          if (gp !== undefined && gp !== null) {
            totalEarnedCr += cr;
            if (catCredits[c.category] !== undefined) catCredits[c.category] += cr;
            if (!isNptelCourse(c)) {
              totalPts += gp * cr;
              totalGradedCr += cr;
              semHasGraded = true;
            }
          }
        });
        if (semHasGraded) {
          gradedSemCount += 1;
          const cumCgpa = totalGradedCr > 0 ? totalPts / totalGradedCr : 0;
          cumCgpaBySemId[sem.id] = cumCgpa;
          trend.push({
            name: sem.name.replace('SEMESTER ', 'S'),
            sgpa: Number(sgpa.toFixed(2)),
            cgpa: Number(cumCgpa.toFixed(2))
          });
        }
      }
    });

    const { predCgpaBySemId, hasCappedCategory } = calcPredictedCGPABySem(
      activePlan?.semesters || [],
      effectiveCategories,
      gradePoints
    );

    const cgpa = totalGradedCr > 0 ? totalPts / totalGradedCr : 0;
    return {
      cgpa,
      totalEarnedCr,
      totalGradedCr,
      gradedSemCount,
      catCredits,
      trend,
      cumCgpaBySemId,
      predCgpaBySemId,
      hasCappedCategory
    };
  }, [activePlan, categories, effectiveCategories, gradePoints]);

  const allPlanCodes = useMemo(() => {
    const s = new Set();
    (activePlan?.semesters || []).forEach((sem) => {
      if (!sem.enabled) return;
      sem.courses.forEach((c) => {
        if (c.enabled !== false && c.code) s.add(c.code.trim().toUpperCase());
      });
    });
    return s;
  }, [activePlan]);

  // Map of uppercase course code -> semester label for courses finished in other enabled semesters
  const completedCoursesMap = useMemo(() => {
    const map = {};
    (activePlan?.semesters || []).forEach((sem) => {
      if (!sem.enabled || sem.id === focusedSemId) return;
      const semLabel = sem.name.replace('SEMESTER ', 'Sem ');
      sem.courses.forEach((c) => {
        if (c.enabled === false || c.grade === 'N' || !c.code) return;
        const code = c.code.trim().toUpperCase();
        if (!code || code.includes('XXX')) return;
        if (!map[code]) map[code] = semLabel;
      });
    });
    return map;
  }, [activePlan, focusedSemId]);

  // Lookup map of course code -> course title for prerequisite hover tooltips
  const codeTitleMap = useMemo(() => {
    const map = {};
    Object.values(plans).forEach((plan) => {
      (plan?.semesters || []).forEach((sem) => {
        (sem.courses || []).forEach((c) => {
          if (c.code && c.title) map[c.code.trim().toUpperCase()] = c.title;
        });
      });
    });
    BUILTIN_CATALOG.forEach((c) => {
      if (c.code && c.title && !map[c.code.trim().toUpperCase()]) {
        map[c.code.trim().toUpperCase()] = c.title;
      }
    });
    catalog.forEach((c) => {
      if (c.code && c.title && !map[c.code.trim().toUpperCase()]) {
        map[c.code.trim().toUpperCase()] = c.title;
      }
    });
    return map;
  }, [plans, catalog]);

  const focusedSem = useMemo(
    () => (activePlan?.semesters || []).find((s) => s.id === focusedSemId) || null,
    [activePlan, focusedSemId]
  );

  // Merge built-in Excel catalog with any user-added / uploaded courses
  const mergedCatalog = useMemo(() => {
    const out = [];
    const seen = new Set();
    const pushItem = (item, isBuiltin) => {
      const key = `${item.term}|${item.category}|${item.branch || ''}|${item.code}|${item.title}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push(isBuiltin ? { ...item, _builtin: true } : item);
    };
    catalog.forEach((item) => pushItem(item, false));
    BUILTIN_CATALOG.forEach((item) => pushItem(item, true));
    return out;
  }, [catalog]);

  // Resolve available PME, OE, HSE, SME courses for the focused term & user's branch
  // (Ignores semester restrictions like "Sem VII only" — if available, show it!)
  const availablePoolForBranch = useMemo(() => {
    const list = [];
    const seenNptel = new Set();
    mergedCatalog.forEach((item) => {
      const itemIsNptel =
        (item.title || '').toLowerCase().includes('nptel') ||
        (item.code || '').toLowerCase().includes('nptel');
      // NPTEL courses are available in both Odd and Even semesters
      if (!itemIsNptel && focusedSem && item.term && item.term !== focusedSem.term) return;
      if (itemIsNptel) {
        const nptelKey = `${(item.code || '').trim().toUpperCase()}|${(item.title || '').trim().toLowerCase()}`;
        if (seenNptel.has(nptelKey)) return;
        seenNptel.add(nptelKey);
      }
      const eligibleCats = [];
      let primaryCategory = null;
      let sourceBranch = null;

      if (item.category === 'HSE') {
        primaryCategory = 'HSE';
        eligibleCats.push('HSE');
        if (item.isOE || item.oe) eligibleCats.push('OE');
      } else if (item.category === 'SME') {
        primaryCategory = 'SME';
        eligibleCats.push('SME');
        if (item.isOE || item.oe) eligibleCats.push('OE');
      } else if (item.category === 'OE') {
        primaryCategory = 'OE';
        eligibleCats.push('OE');
      } else if (item.category === 'PME') {
        if (item.branch === userBranch) {
          primaryCategory = 'PME';
          eligibleCats.push('PME');
        } else if (item.isOE || item.oe) {
          primaryCategory = 'OE';
          eligibleCats.push('OE');
          sourceBranch = item.branch;
        }
      }

      if (!primaryCategory) return;
      list.push({
        ...item,
        resolvedCategory: primaryCategory,
        eligibleCategories: eligibleCats,
        sourceBranch
      });
    });
    return list;
  }, [mergedCatalog, focusedSem, userBranch]);

  const poolCounts = useMemo(() => {
    const counts = { ALL: availablePoolForBranch.length, PME: 0, OE: 0, HSE: 0, SME: 0 };
    availablePoolForBranch.forEach((item) => {
      item.eligibleCategories.forEach((cat) => {
        if (counts[cat] !== undefined) counts[cat] += 1;
      });
    });
    return counts;
  }, [availablePoolForBranch]);

  const filteredPool = useMemo(() => {
    const q = poolSearch.trim().toLowerCase();
    return availablePoolForBranch.filter((item) => {
      if (poolCategory !== 'ALL' && !item.eligibleCategories.includes(poolCategory)) {
        return false;
      }
      if (!q) return true;
      return (
        (item.code || '').toLowerCase().includes(q) ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.slot || '').toLowerCase().includes(q) ||
        (item.room || '').toLowerCase().includes(q) ||
        (item.sourceBranch || '').toLowerCase().includes(q) ||
        (item.instructor || '').toLowerCase().includes(q)
      );
    });
  }, [availablePoolForBranch, poolCategory, poolSearch]);

  // Shared semester/course update helpers
  const updateActiveSemesters = (updater) => {
    setPlans((prev) => {
      const current = prev[activePlanId];
      if (!current) return prev;
      return {
        ...prev,
        [activePlanId]: { ...current, semesters: updater(current.semesters) }
      };
    });
  };

  const updateCourse = (semId, courseId, patch) => {
    updateActiveSemesters((semesters) =>
      semesters.map((s) =>
        s.id === semId
          ? {
              ...s,
              courses: s.courses.map((c) =>
                c.id === courseId ? { ...c, ...patch } : c
              )
            }
          : s
      )
    );
  };

  // Track actions
  const handleCreateTrack = () => {
    const name = newTrackName.trim();
    if (!name) return;
    const id = 'track_' + Date.now();
    const sems = cloneCurrent
      ? JSON.parse(JSON.stringify(activePlan.semesters))
      : activePlan.semesters.map((s) => ({ ...s, courses: [], enabled: true }));
    setPlans((prev) => ({ ...prev, [id]: { id, name, honors: Boolean(newTrackHonors), semesters: sems } }));
    setActivePlanId(id);
    setNewTrackName('');
    setNewTrackHonors(false);
    setShowNewTrack(false);
    showToast(`Created track "${name}"`);
  };

  const handleRenameTrack = () => {
    const name = renameTrackName.trim();
    if (!name) return;
    setPlans((prev) => ({
      ...prev,
      [activePlanId]: {
        ...prev[activePlanId],
        name,
        honors: Boolean(renameTrackHonors)
      }
    }));
    setShowRenameTrack(false);
    showToast('Track updated');
  };

  const requestDeleteTrack = () => {
    if (Object.keys(plans).length <= 1) {
      showToast('Cannot delete the only track');
      return;
    }
    const deletingId = activePlanId;
    setConfirmState({
      title: 'Delete Track',
      message: `Are you sure you want to delete "${activePlan?.name}"? This cannot be undone.`,
      confirmLabel: 'Delete Track',
      onConfirm: () => {
        setPlans((prev) => {
          if (Object.keys(prev).length <= 1) return prev;
          const nextPlans = { ...prev };
          delete nextPlans[deletingId];
          const fallbackId = Object.keys(nextPlans)[0];
          setActivePlanId(fallbackId);
          const sems = nextPlans[fallbackId]?.semesters || [];
          const defaultSemId = getDefaultSemId(sems);
          if (sems.length > 0 && !sems.some((s) => s.id === marksSemId)) {
            setMarksSemId(defaultSemId);
          }
          if (sems.length > 0 && !sems.some((s) => s.id === timetableSemId)) {
            setTimetableSemId(defaultSemId);
          }
          return nextPlans;
        });
        setFocusedSemId(null);
        showToast('Track deleted');
      }
    });
  };

  // Semester actions
  const toggleSemesterEnabled = (semId) => {
    updateActiveSemesters((semesters) =>
      semesters.map((s) => (s.id === semId ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const addSemester = () => {
    const existing = activePlan?.semesters || [];
    const nextIdx = existing.length;
    const numeral = ROMAN_NUMERALS[nextIdx] || String(nextIdx + 1);
    const term = nextIdx % 2 === 0 ? 'Odd' : 'Even';
    const newSem = {
      id: 'sem_' + Date.now(),
      name: `SEMESTER ${numeral}`,
      term,
      dates: '',
      enabled: false,
      courses: []
    };
    updateActiveSemesters((semesters) => [...semesters, newSem]);
    showToast(`Added ${newSem.name}`);
  };

  const requestRemoveSemester = (semId) => {
    const sem = (activePlan?.semesters || []).find((s) => s.id === semId);
    if (!sem) return;
    if ((activePlan?.semesters?.length || 0) <= 1) {
      showToast('Cannot remove the only semester');
      return;
    }
    setConfirmState({
      title: `Remove ${sem.name}`,
      message: `This will remove ${sem.name} and its ${sem.courses.length} course(s) from the active track.`,
      confirmLabel: 'Remove',
      onConfirm: () => {
        updateActiveSemesters((semesters) => semesters.filter((s) => s.id !== semId));
        if (focusedSemId === semId) setFocusedSemId(null);
        const remaining = (activePlan?.semesters || []).filter((s) => s.id !== semId);
        const fallbackId = getDefaultSemId(remaining);
        if (marksSemId === semId && remaining.length > 0) {
          setMarksSemId(fallbackId);
        }
        if (timetableSemId === semId && remaining.length > 0) {
          setTimetableSemId(fallbackId);
        }
        showToast(`Removed ${sem.name}`);
      }
    });
  };

  // Course actions
  const toggleCourseEnabled = (semId, courseId) => {
    const sem = (activePlan?.semesters || []).find((s) => s.id === semId);
    const course = sem?.courses.find((c) => c.id === courseId);
    if (!course) return;
    updateCourse(semId, courseId, { enabled: course.enabled === false });
  };

  const updateCourseField = (semId, courseId, field, value) => {
    if (field === 'code') {
      const sem = (activePlan?.semesters || []).find((s) => s.id === semId);
      const course = sem?.courses.find((c) => c.id === courseId);
      const oldKey = course ? course.code || course.id : null;
      const newKey = value || courseId;
      if (oldKey && oldKey !== newKey && marks[oldKey]) {
        setMarks((prev) => {
          if (!prev[oldKey] || prev[newKey]) return prev;
          const next = { ...prev, [newKey]: prev[oldKey] };
          delete next[oldKey];
          return next;
        });
      }
    }
    updateCourse(semId, courseId, {
      [field]: field === 'credits' ? Math.max(0, Number(value || 0)) : value
    });
  };

  const addCourseToSem = (semId, course) => {
    const newCourse = {
      id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      code: course.code || '',
      title: course.title || 'Untitled Course',
      category: course.resolvedCategory || course.category || 'PME',
      ltpc: course.ltpc || String(course.credits || 3),
      credits: Number(course.credits || 3),
      grade: course.isPassFail ? 'Y' : course.grade || 'S',
      slot: course.slot && course.slot !== '-' ? course.slot : undefined,
      room: course.room && course.room !== '-' ? course.room : undefined,
      isPassFail: course.isPassFail || undefined,
      enabled: true
    };
    updateActiveSemesters((semesters) =>
      semesters.map((s) =>
        s.id === semId ? { ...s, courses: [...s.courses, newCourse] } : s
      )
    );
    showToast(`Added ${newCourse.code || newCourse.title}`);
  };

  const removeCourse = (semId, courseId) => {
    updateActiveSemesters((semesters) =>
      semesters.map((s) =>
        s.id === semId
          ? { ...s, courses: s.courses.filter((c) => c.id !== courseId) }
          : s
      )
    );
  };

  const reorderCourse = (semId, fromIndex, toIndex) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    updateActiveSemesters((semesters) =>
      semesters.map((s) => {
        if (s.id !== semId) return s;
        if (fromIndex >= s.courses.length || toIndex >= s.courses.length) return s;
        const next = [...s.courses];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return { ...s, courses: next };
      })
    );
  };

  const handleManualAdd = (e) => {
    e.preventDefault();
    if (!focusedSemId) return;
    const normCode = manualCourse.code.trim().toUpperCase();
    const matched = normCode
      ? availablePoolForBranch.find((c) => c.code?.trim().toUpperCase() === normCode) ||
        mergedCatalog.find((c) => c.code?.trim().toUpperCase() === normCode)
      : null;

    if (!manualCourse.title.trim() && !matched) return;

    const courseToAdd = matched
      ? {
          code: normCode,
          title: manualCourse.title.trim() || matched.title,
          category: manualCourse.category || matched.resolvedCategory || matched.category,
          ltpc:
            manualCourse.ltpc && manualCourse.ltpc !== '3-0-0-3'
              ? manualCourse.ltpc
              : matched.ltpc || manualCourse.ltpc,
          credits:
            Number(manualCourse.credits) && Number(manualCourse.credits) !== 3
              ? Number(manualCourse.credits)
              : Number(matched.credits || manualCourse.credits || 3),
          slot: manualCourse.slot?.trim() || matched.slot || undefined,
          room: manualCourse.room?.trim() || matched.room || undefined,
          isPassFail: matched.isPassFail,
          grade: matched.isPassFail ? 'Y' : manualCourse.grade || 'S'
        }
      : manualCourse;

    addCourseToSem(focusedSemId, courseToAdd);
    setManualCourse({
      code: '',
      title: '',
      category: 'OE',
      ltpc: '3-0-0-3',
      credits: 3,
      slot: '',
      room: '',
      grade: 'S'
    });
  };

  // Marks Sheet actions (never overwrite the user's manually chosen grade)
  const updateMarkComponent = (courseKey, compId, field, value) => {
    setMarks((prev) => {
      const list = prev[courseKey] ? [...prev[courseKey]] : [];
      return {
        ...prev,
        [courseKey]: list.map((m) => (m.id === compId ? { ...m, [field]: value } : m))
      };
    });
  };

  const addMarkComponent = (courseKey) => {
    setMarks((prev) => {
      const list = prev[courseKey] ? [...prev[courseKey]] : [];
      return {
        ...prev,
        [courseKey]: [
          ...list,
          {
            id: 'm_' + Date.now(),
            name: 'New Component',
            date: '',
            score: 0,
            total: 100,
            weight: 0,
            status: 'pred'
          }
        ]
      };
    });
  };

  const removeMarkComponent = (courseKey, compId) => {
    setMarks((prev) => ({
      ...prev,
      [courseKey]: (prev[courseKey] || []).filter((m) => m.id !== compId)
    }));
  };

  // Excel upload
  const importCoursesFromSheet = async (wb, sheetName, term) => {
    try {
      const { courses, error } = await parseCourseSheet(wb, sheetName, term, userBranch);
      if (error) {
        showToast(error);
        return;
      }
      setCatalog((prev) => {
        const filtered = prev.filter(
          (c) => !(c.term === term && c.branch === userBranch && c.category === 'PME')
        );
        return [...filtered, ...courses];
      });
      showToast(`Imported ${courses.length} ${term} Sem PMEs for ${userBranch} (${sheetName})`);
    } catch (err) {
      console.error(err);
      showToast('Failed to parse selected sheet');
    }
  };

  const handleUploadPMEExcel = async (e, term) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const XLSX = await loadXLSX();
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const electivesTab = wb.SheetNames.find((n) => n.toLowerCase().includes('elective'));
      if (!electivesTab) {
        setSheetPicker({ wb, term, fileName: file.name, sheets: wb.SheetNames });
        return;
      }
      await importCoursesFromSheet(wb, electivesTab, term);
    } catch (err) {
      console.error(err);
      showToast('Failed to load/parse Excel file (check internet connection)');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddToPool = (e) => {
    e.preventDefault();
    if (!poolForm.code.trim() || !poolForm.title.trim()) return;
    setCatalog((prev) => [
      ...prev,
      {
        code: poolForm.code.trim().toUpperCase(),
        title: poolForm.title.trim(),
        ltpc: poolForm.ltpc || String(poolForm.credits),
        credits: Number(poolForm.credits || 3),
        term: focusedSem ? focusedSem.term : poolForm.term,
        branch: userBranch,
        category: 'PME',
        slot: poolForm.slot || '-',
        room: poolForm.room || '-',
        instructor: poolForm.instructor || '-',
        prereqs: []
      }
    ]);
    setPoolForm({
      code: '',
      title: '',
      credits: 3,
      ltpc: '3-0-0-3',
      slot: '-',
      room: '',
      instructor: '',
      term: focusedSem ? focusedSem.term : 'Odd'
    });
    setShowPoolForm(false);
    showToast('Added course to pool');
  };

  const handleRemoveFromPool = (code, term) => {
    setCatalog((prev) =>
      prev.filter((c) => !(c.code === code && c.term === term && c.branch === userBranch))
    );
  };

  // JSON Export / Import / Reset
  const exportJSON = () => {
    const blob = new Blob(
      [JSON.stringify({ plans, activePlanId, marks, catalog, userBranch, theme, settings }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `course-plan-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const result = validateBackupJSON(parsed);
        if (!result.valid) {
          showToast(result.error);
          return;
        }
        setPlans(result.data.plans);
        setActivePlanId(result.data.activePlanId);
        setMarks(result.data.marks);
        setCatalog(result.data.catalog);
        setUserBranch(result.data.userBranch);
        setTheme(result.data.theme || ACTIVE_THEME);
        setSettings(result.data.settings);
        setFocusedSemId(null);
        const sems = result.data.plans[result.data.activePlanId]?.semesters || [];
        const defaultSemId = getDefaultSemId(sems);
        if (sems.length > 0) {
          setMarksSemId(defaultSemId);
          setTimetableSemId(defaultSemId);
        }
        showToast('Imported backup JSON');
      } catch {
        showToast('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const requestReset = () => {
    setConfirmState({
      title: 'Reset All Data',
      message:
        'This will replace your current plans, marks, elective pool, and settings with the starter sample data.',
      confirmLabel: 'Reset',
      onConfirm: () => {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        setPlans(INITIAL_PLANS);
        setActivePlanId('main');
        setMarks(INITIAL_MARKS);
        setCatalog([]);
        setUserBranch('CSE');
        setTheme(ACTIVE_THEME);
        setSettings({
          gradePoints: { ...DEFAULT_SETTINGS.gradePoints },
          gradeCutoffs: { ...DEFAULT_SETTINGS.gradeCutoffs },
          defaultTargetGrade: DEFAULT_SETTINGS.defaultTargetGrade,
          categories: DEFAULT_SETTINGS.categories.map((c) => ({ ...c }))
        });
        setFocusedSemId(null);
        const defaultSemId = getDefaultSemId(INITIAL_PLANS.main?.semesters || []);
        setMarksSemId(defaultSemId);
        setTimetableSemId(defaultSemId);
        showToast('Reset to starter sample data');
      }
    });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-14 py-2 md:py-0 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-3">
          {/* Top row on mobile: Brand + ProfileMenu; full left group on md+ */}
          <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-3 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <div>
                <div className="text-sm font-semibold leading-tight text-slate-900">
                  Course Planner
                </div>
                <div className="text-[11px] text-slate-500 leading-tight tabular-nums">
                  CGPA {metrics.cgpa.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="hidden md:block h-5 w-px bg-slate-200 mx-1 shrink-0" />

            {/* Track Switcher (inline on md+) */}
            <div className="hidden md:flex items-center gap-1 min-w-0">
              <select
                value={activePlanId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setActivePlanId(nextId);
                  setFocusedSemId(null);
                  const sems = plans[nextId]?.semesters || [];
                  const defaultSemId = getDefaultSemId(sems);
                  if (sems.length > 0 && !sems.some((s) => s.id === marksSemId)) {
                    setMarksSemId(defaultSemId);
                  }
                  if (sems.length > 0 && !sems.some((s) => s.id === timetableSemId)) {
                    setTimetableSemId(defaultSemId);
                  }
                }}
                aria-label="Active track"
                className="text-xs font-medium border border-slate-200 rounded-md px-2 py-1.5 bg-white hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-400 max-w-[180px] lg:max-w-xs"
              >
                {Object.values(plans).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  setRenameTrackName(activePlan?.name || '');
                  setRenameTrackHonors(Boolean(activePlan?.honors));
                  setShowRenameTrack(true);
                }}
                title="Edit track"
                aria-label="Edit track"
                className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={requestDeleteTrack}
                title="Delete track"
                aria-label="Delete track"
                className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setNewTrackHonors(Boolean(activePlan?.honors));
                  setShowNewTrack(true);
                }}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Track
              </button>
              <button
                onClick={() => setShowCompare(true)}
                title="Compare tracks side-by-side"
                aria-label="Compare tracks"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0"
              >
                <GitCompareArrows className="w-3.5 h-3.5" /> Compare
              </button>
            </div>

            {/* Mobile ProfileMenu */}
            <div className="md:hidden shrink-0">
              <ProfileMenu
                userBranch={userBranch}
                setUserBranch={setUserBranch}
                theme={theme}
                setTheme={setTheme}
                onOpenSettings={() => setShowSettings(true)}
                onExportJSON={exportJSON}
                onImportJSON={importJSON}
                onRequestReset={requestReset}
              />
            </div>
          </div>

          {/* Mobile Track Switcher Row */}
          <div className="flex md:hidden items-center gap-1 w-full">
            <select
              value={activePlanId}
              onChange={(e) => {
                const nextId = e.target.value;
                setActivePlanId(nextId);
                setFocusedSemId(null);
                const sems = plans[nextId]?.semesters || [];
                const defaultSemId = getDefaultSemId(sems);
                if (sems.length > 0 && !sems.some((s) => s.id === marksSemId)) {
                  setMarksSemId(defaultSemId);
                }
                if (sems.length > 0 && !sems.some((s) => s.id === timetableSemId)) {
                  setTimetableSemId(defaultSemId);
                }
              }}
              aria-label="Active track"
              className="flex-1 min-w-0 max-w-[140px] text-[11px] font-medium border border-slate-200 rounded-md px-2 py-1.5 bg-white hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              {Object.values(plans).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setRenameTrackName(activePlan?.name || '');
                setRenameTrackHonors(Boolean(activePlan?.honors));
                setShowRenameTrack(true);
              }}
              title="Edit track"
              aria-label="Edit track"
              className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 active:bg-slate-100 shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={requestDeleteTrack}
              title="Delete track"
              aria-label="Delete track"
              className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 active:bg-red-100 shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setNewTrackHonors(Boolean(activePlan?.honors));
                setShowNewTrack(true);
              }}
              title="New track"
              aria-label="New track"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-50 active:bg-slate-100 shrink-0 whitespace-nowrap"
            >
              <Plus className="w-3 h-3" /> Track
            </button>
            <button
              onClick={() => setShowCompare(true)}
              title="Compare tracks side-by-side"
              aria-label="Compare tracks"
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-50 active:bg-slate-100 shrink-0 whitespace-nowrap"
            >
              <GitCompareArrows className="w-3 h-3" /> Compare
            </button>
          </div>

          {/* Desktop/Tablet ProfileMenu */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <ProfileMenu
              userBranch={userBranch}
              setUserBranch={setUserBranch}
              theme={theme}
              setTheme={setTheme}
              onOpenSettings={() => setShowSettings(true)}
              onExportJSON={exportJSON}
              onImportJSON={importJSON}
              onRequestReset={requestReset}
            />
          </div>
        </div>

        {/* NAVIGATION TABS (Tablet & Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex max-w-7xl mx-auto px-4 sm:px-6 items-center gap-1 border-t border-slate-100 overflow-x-auto no-scrollbar"
        >
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'planner', label: 'Course Plan', icon: ListChecks },
            { id: 'marks', label: 'Marks Sheet', icon: Calculator },
            { id: 'timetable', label: 'Timetable', icon: Calendar }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'planner') setFocusedSemId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main
        className={`max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-24 md:py-6 ${
          activeTab === 'timetable' || activeTab === 'marks'
            ? 'print:max-w-none print:px-0 print:py-0'
            : 'print:hidden'
        }`}
      >
        <div
          key={`${activeTab}-${activeTab === 'planner' && focusedSem ? focusedSem.id : 'main'}`}
          className="animate-tab-in"
        >
        {activeTab === 'overview' && (
          <Suspense
            fallback={
              <div className="py-16 text-center text-xs text-slate-400">
                Loading overview…
              </div>
            }
          >
            <OverviewTab
              metrics={metrics}
              categories={effectiveCategories}
              activePlan={activePlan}
              gradePoints={gradePoints}
            />
          </Suspense>
        )}

        {activeTab === 'planner' && !focusedSem && (
          <CoursePlanTab
            activePlan={activePlan}
            metrics={metrics}
            categories={effectiveCategories}
            gradePoints={gradePoints}
            toggleSemesterEnabled={toggleSemesterEnabled}
            toggleCourseEnabled={toggleCourseEnabled}
            updateCourseField={updateCourseField}
            removeCourse={removeCourse}
            reorderCourse={reorderCourse}
            addSemester={addSemester}
            removeSemester={requestRemoveSemester}
            setFocusedSemId={setFocusedSemId}
          />
        )}

        {activeTab === 'planner' && focusedSem && (
          <AddCourseView
            focusedSem={focusedSem}
            userBranch={userBranch}
            theme={theme}
            categories={effectiveCategories}
            gradePoints={gradePoints}
            filteredPool={filteredPool}
            allPoolCourses={availablePoolForBranch}
            poolCounts={poolCounts}
            poolCategory={poolCategory}
            setPoolCategory={setPoolCategory}
            allPlanCodes={allPlanCodes}
            completedCoursesMap={completedCoursesMap}
            codeTitleMap={codeTitleMap}
            poolSearch={poolSearch}
            setPoolSearch={setPoolSearch}
            onBack={() => setFocusedSemId(null)}
            addCourseToSem={addCourseToSem}
            removeCourse={removeCourse}
            reorderCourse={reorderCourse}
            handleUploadPMEExcel={handleUploadPMEExcel}
            poolForm={poolForm}
            setPoolForm={setPoolForm}
            showPoolForm={showPoolForm}
            setShowPoolForm={setShowPoolForm}
            handleAddToPool={handleAddToPool}
            handleRemoveFromPool={handleRemoveFromPool}
            manualCourse={manualCourse}
            setManualCourse={setManualCourse}
            handleManualAdd={handleManualAdd}
            onError={showToast}
          />
        )}

        {activeTab === 'marks' && (
          <MarksSheetTab
            activePlan={activePlan}
            userBranch={userBranch}
            marks={marks}
            marksSemId={marksSemId}
            setMarksSemId={setMarksSemId}
            gradePoints={gradePoints}
            gradeCutoffs={gradeCutoffs}
            defaultTargetGrade={settings.defaultTargetGrade}
            updateCourseGrade={(semId, courseId, grade) =>
              updateCourse(semId, courseId, { grade })
            }
            addMarkComponent={addMarkComponent}
            updateMarkComponent={updateMarkComponent}
            removeMarkComponent={removeMarkComponent}
          />
        )}

        {activeTab === 'timetable' && (
          <TimetableTab
            activePlan={activePlan}
            userBranch={userBranch}
            theme={theme}
            timetableSemId={timetableSemId}
            setTimetableSemId={setTimetableSemId}
            updateCourseField={updateCourseField}
          />
        )}
        </div>
      </main>

      {/* MODALS */}
      <NewTrackModal
        open={showNewTrack}
        newTrackName={newTrackName}
        setNewTrackName={setNewTrackName}
        cloneCurrent={cloneCurrent}
        setCloneCurrent={setCloneCurrent}
        honors={newTrackHonors}
        setHonors={setNewTrackHonors}
        onClose={() => setShowNewTrack(false)}
        onCreate={handleCreateTrack}
      />

      <RenameTrackModal
        open={showRenameTrack}
        renameTrackName={renameTrackName}
        setRenameTrackName={setRenameTrackName}
        renameTrackHonors={renameTrackHonors}
        setRenameTrackHonors={setRenameTrackHonors}
        onClose={() => setShowRenameTrack(false)}
        onSave={handleRenameTrack}
      />

      <SheetPickerModal
        sheetPicker={sheetPicker}
        onClose={() => setSheetPicker(null)}
        onSelectSheet={async (wb, name, term) => {
          setSheetPicker(null);
          await importCoursesFromSheet(wb, name, term);
        }}
      />

      <ConfirmModal
        confirmState={confirmState}
        onClose={() => setConfirmState(null)}
      />

      <SettingsModal
        open={showSettings}
        settings={settings}
        onClose={() => setShowSettings(false)}
        onSave={(next) => {
          setSettings(normalizeSettings(next));
          showToast('Saved academic settings');
        }}
      />

      <CompareTracksModal
        open={showCompare}
        plans={plans}
        activePlanId={activePlanId}
        categories={categories}
        gradePoints={gradePoints}
        onClose={() => setShowCompare(false)}
      />

      {/* PRINTABLE TRANSCRIPT (visible only when printing outside Timetable & Marks tabs) */}
      {activeTab !== 'timetable' && activeTab !== 'marks' && (
        <PrintableTranscript
          activePlan={activePlan}
          userBranch={userBranch}
          metrics={metrics}
          categories={effectiveCategories}
          gradePoints={gradePoints}
        />
      )}

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 pb-[env(safe-area-inset-bottom)] print:hidden"
      >
        <div className="grid grid-cols-4">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'planner', label: 'Plan', icon: ListChecks },
            { id: 'marks', label: 'Marks', icon: Calculator },
            { id: 'timetable', label: 'Timetable', icon: Calendar }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id !== 'planner') setFocusedSemId(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition active:bg-slate-100 ${
                  active ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                {active && (
                  <span className="absolute top-0 inset-x-5 h-0.5 rounded-full bg-slate-900" />
                )}
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 right-4 md:left-auto md:right-4 z-50 px-3.5 py-2.5 md:py-2 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg text-center md:text-left print:hidden"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
