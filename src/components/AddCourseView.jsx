import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Trash2,
  Upload,
  Plus,
  Search,
  BookOpen,
  GripVertical,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X
} from 'lucide-react';
import { CATEGORIES, GRADE_POINTS } from '../constants';
import { calcSGPA } from '../utils/grades';
import { evaluatePrereqs } from '../utils/prereqs';
import { findSlotClashes, parseSlotTokens } from '../data/slotSystem';
import { TimetableMiniGrid } from './TimetableGrid';

/**
 * Focused Split-View for adding courses to a single Draft semester:
 * - Left: Semester drop zone + manual course entry (with LTPC & credits)
 * - Right: Odd/Even Sem PME pool with .xlsx upload, prereq checks, and slot clash detection
 */
export default function AddCourseView({
  focusedSem,
  userBranch,
  theme,
  categories = CATEGORIES,
  gradePoints = GRADE_POINTS,
  filteredPool,
  allPoolCourses,
  poolCounts = { ALL: 0, PME: 0, OE: 0, HSE: 0, SME: 0 },
  poolCategory = 'ALL',
  setPoolCategory,
  allPlanCodes,
  completedCoursesMap = {},
  codeTitleMap = {},
  poolSearch,
  setPoolSearch,
  onBack,
  addCourseToSem,
  removeCourse,
  reorderCourse,
  handleUploadPMEExcel,
  poolForm,
  setPoolForm,
  showPoolForm,
  setShowPoolForm,
  handleAddToPool,
  handleRemoveFromPool,
  manualCourse,
  setManualCourse,
  handleManualAdd,
  onError
}) {
  const [dragOverSem, setDragOverSem] = useState(false);
  const [leftDragIdx, setLeftDragIdx] = useState(null);
  const [leftDragOverIdx, setLeftDragOverIdx] = useState(null);

  // Additional right-column filters & sort
  const [slotFilter, setSlotFilter] = useState('ALL');
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [onlyNoClash, setOnlyNoClash] = useState(false);
  const [hideAdded, setHideAdded] = useState(false);
  const [sortBy, setSortBy] = useState('code'); // code | title | credits | slot

  const manualMatch = useMemo(() => {
    const code = (manualCourse.code || '').trim().toUpperCase();
    if (code.length < 4) return null;
    const pool = allPoolCourses || filteredPool;
    return pool.find((c) => c.code?.trim().toUpperCase() === code) || null;
  }, [manualCourse.code, allPoolCourses, filteredPool]);

  const semIdentifiers = useMemo(() => {
    const codes = new Set();
    const titles = new Set();
    (focusedSem?.courses || []).forEach((c) => {
      if (c.code) codes.add(c.code.trim().toUpperCase());
      if (c.title) titles.add(c.title.trim().toLowerCase());
    });
    return { codes, titles };
  }, [focusedSem]);

  // Unique slot tokens present in the current filtered pool
  const availableSlotOptions = useMemo(() => {
    const s = new Set();
    filteredPool.forEach((item) => {
      parseSlotTokens(item.slot).forEach((tok) => s.add(tok));
    });
    return Array.from(s).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [filteredPool]);

  const effectiveSlotFilter =
    slotFilter !== 'ALL' && availableSlotOptions.includes(slotFilter) ? slotFilter : 'ALL';

  const isCourseAdded = (item) =>
    Boolean(
      (item.code &&
        !item.code.toUpperCase().includes('XXX') &&
        semIdentifiers.codes.has(item.code.trim().toUpperCase())) ||
        (item.title && semIdentifiers.titles.has(item.title.trim().toLowerCase()))
    );

  const getCompletedSem = (item) => {
    if (!item.code) return null;
    const code = item.code.trim().toUpperCase();
    if (!code || code.includes('XXX')) return null;
    return completedCoursesMap[code] || null;
  };

  // Apply slot, eligible, no-clash, hide-added filters & sorting
  const displayedPool = useMemo(() => {
    const list = filteredPool
      .map((item) => {
        const prereqEval = evaluatePrereqs(item, allPlanCodes);
        const clashes = findSlotClashes(focusedSem?.courses || [], item.slot).map(
          (c) => c.code || c.title
        );
        const alreadyAdded = isCourseAdded(item);
        const completedSem = alreadyAdded ? null : getCompletedSem(item);
        const slotTokens = parseSlotTokens(item.slot);
        return { item, prereqEval, clashes, alreadyAdded, completedSem, slotTokens };
      })
      .filter(({ prereqEval, clashes, alreadyAdded, completedSem, slotTokens }) => {
        const unavailable = alreadyAdded || Boolean(completedSem);
        if (effectiveSlotFilter !== 'ALL' && !slotTokens.includes(effectiveSlotFilter)) return false;
        if (onlyEligible && prereqEval.hasPrereqs && !prereqEval.met) return false;
        if (onlyNoClash && !unavailable && clashes.length > 0) return false;
        if (hideAdded && unavailable) return false;
        return true;
      });

    list.sort((a, b) => {
      if (sortBy === 'title') {
        return (a.item.title || '').localeCompare(b.item.title || '');
      }
      if (sortBy === 'credits') {
        return Number(b.item.credits || 0) - Number(a.item.credits || 0);
      }
      if (sortBy === 'slot') {
        return (a.item.slot || 'ZZZ').localeCompare(b.item.slot || 'ZZZ', undefined, {
          numeric: true
        });
      }
      return (a.item.code || '').localeCompare(b.item.code || '', undefined, { numeric: true });
    });

    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredPool, allPlanCodes, completedCoursesMap, focusedSem?.courses, semIdentifiers, effectiveSlotFilter, onlyEligible, onlyNoClash, hideAdded, sortBy]);

  const hasActiveFilters =
    poolCategory !== 'ALL' ||
    Boolean(poolSearch.trim()) ||
    effectiveSlotFilter !== 'ALL' ||
    onlyEligible ||
    onlyNoClash ||
    hideAdded;

  const clearAllFilters = () => {
    setPoolCategory?.('ALL');
    setPoolSearch('');
    setSlotFilter('ALL');
    setOnlyEligible(false);
    setOnlyNoClash(false);
    setHideAdded(false);
  };

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to all semesters
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* LEFT: Focused Semester Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverSem(true);
          }}
          onDragLeave={() => setDragOverSem(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverSem(false);
            const raw = e.dataTransfer.getData('application/json');
            if (!raw) return;
            try {
              const course = JSON.parse(raw);
              addCourseToSem(focusedSem.id, course);
            } catch (err) {
              console.error('Failed to read dropped course data', err);
              onError?.('Could not add dropped course');
            }
          }}
          className={`border rounded-lg bg-white overflow-hidden transition ${
            dragOverSem ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-200'
          }`}
        >
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-900">
                {focusedSem.name} ({focusedSem.term} Sem)
              </div>
              <div className="text-[11px] text-slate-500">
                <span className="hidden lg:inline">
                  Drag courses from the right panel and drop them here
                </span>
                <span className="lg:hidden">
                  Tap + Add on courses below to add them here
                </span>
              </div>
            </div>
            <span className="text-xs font-semibold tabular-nums text-slate-900">
              SGPA {calcSGPA(focusedSem.courses, gradePoints).toFixed(2)}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {focusedSem.courses.map((c, idx) => (
              <div
                key={c.id}
                draggable
                onDragStart={(e) => {
                  setLeftDragIdx(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  if (leftDragIdx === null) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (leftDragOverIdx !== idx) setLeftDragOverIdx(idx);
                }}
                onDrop={(e) => {
                  if (leftDragIdx === null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  reorderCourse?.(focusedSem.id, leftDragIdx, idx);
                  setLeftDragIdx(null);
                  setLeftDragOverIdx(null);
                }}
                onDragEnd={() => {
                  setLeftDragIdx(null);
                  setLeftDragOverIdx(null);
                }}
                className={`px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs transition ${
                  leftDragIdx === idx ? 'opacity-40' : ''
                } ${leftDragOverIdx === idx && leftDragIdx !== idx ? 'border-t-2 border-t-slate-900 bg-slate-50' : ''}`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <GripVertical className="hidden lg:block w-3.5 h-3.5 text-slate-300 hover:text-slate-600 cursor-grab active:cursor-grabbing shrink-0" />
                  <span className="font-mono text-[11px] text-slate-500 shrink-0">{c.code || '—'}</span>
                  <span className="font-medium text-slate-900 truncate">{c.title}</span>
                  {c.slot && c.slot !== '-' && (
                    <span className="hidden sm:inline text-[10px] text-slate-400 shrink-0">Slot {c.slot}</span>
                  )}
                  {c.room && c.room !== '-' && (
                    <span className="hidden sm:inline text-[10px] text-slate-400 italic shrink-0">({c.room})</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <span className="px-1.5 py-0.5 text-[10px] rounded bg-slate-100 text-slate-600">
                    {c.category}
                  </span>
                  <span className="tabular-nums text-slate-600">{c.credits}cr</span>
                  <button
                    onClick={() => removeCourse(focusedSem.id, c.id)}
                    aria-label={`Remove ${c.title}`}
                    className="p-1 sm:p-0 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {focusedSem.courses.length === 0 && (
              <div className="px-4 py-8 text-center text-xs text-slate-400">
                Drop a PME here or add a course manually below.
              </div>
            )}
          </div>

          {/* Manual Add Form */}
          <form
            onSubmit={handleManualAdd}
            className="p-3 bg-slate-50 border-t border-slate-200 space-y-2"
          >
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
              <input
                placeholder="Code"
                value={manualCourse.code}
                onChange={(e) =>
                  setManualCourse({ ...manualCourse, code: e.target.value.toUpperCase() })
                }
                className="col-span-2 sm:col-span-3 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white"
              />
              <input
                placeholder="Course title"
                value={manualCourse.title}
                onChange={(e) => setManualCourse({ ...manualCourse, title: e.target.value })}
                className="col-span-4 sm:col-span-9 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white"
              />
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
              <select
                value={manualCourse.category}
                onChange={(e) => setManualCourse({ ...manualCourse, category: e.target.value })}
                className="col-span-2 sm:col-span-3 text-xs border border-slate-200 rounded px-1.5 py-2 sm:py-1.5 bg-white"
              >
                {categories.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <input
                placeholder="LTPC (3-0-0-3)"
                value={manualCourse.ltpc}
                onChange={(e) => setManualCourse({ ...manualCourse, ltpc: e.target.value })}
                className="col-span-2 sm:col-span-3 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white font-mono"
              />
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Cr"
                value={manualCourse.credits}
                onChange={(e) => setManualCourse({ ...manualCourse, credits: e.target.value })}
                className="col-span-2 sm:col-span-2 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white text-right tabular-nums"
              />
              <input
                placeholder="Slot"
                value={manualCourse.slot || ''}
                onChange={(e) =>
                  setManualCourse({ ...manualCourse, slot: e.target.value.toUpperCase() })
                }
                className="col-span-3 sm:col-span-2 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white font-mono text-center"
              />
              <input
                placeholder="Room"
                value={manualCourse.room || ''}
                onChange={(e) => setManualCourse({ ...manualCourse, room: e.target.value })}
                className="col-span-3 sm:col-span-2 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white text-center"
              />
            </div>
            <button
              type="submit"
              disabled={!manualCourse.title.trim() && !manualCourse.code.trim()}
              className="w-full py-2 sm:py-1.5 text-xs font-medium bg-slate-900 text-white rounded hover:bg-slate-800 disabled:opacity-40"
            >
              {manualMatch ? `Add ${manualMatch.code} (${manualMatch.title})` : 'Add Course'}
            </button>
          </form>
        </div>

        {/* RIGHT: Available Course Pool (PME / OE / HSE / SME) */}
        <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-xs font-bold text-slate-900">
                {focusedSem.term} Sem Electives ({userBranch})
              </div>
              <div className="flex items-center gap-1.5">
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload .xlsx
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={(e) => handleUploadPMEExcel(e, focusedSem.term)}
                    className="hidden"
                  />
                </label>
                <button
                  onClick={() => setShowPoolForm((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to pool
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 flex-wrap">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'PME', label: 'PME' },
                { id: 'OE', label: 'OE' },
                { id: 'HSE', label: 'HSE' },
                { id: 'SME', label: 'SME' }
              ].map((cat) => {
                const active = poolCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPoolCategory?.(cat.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition tabular-nums ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat.label}{' '}
                    <span className={active ? 'text-slate-300' : 'text-slate-400'}>
                      {poolCounts[cat.id] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                value={poolSearch}
                onChange={(e) => setPoolSearch(e.target.value)}
                placeholder="Search code, title, slot, room, branch, or instructor..."
                className="w-full pl-8 pr-7 py-1.5 text-xs border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
              {poolSearch && (
                <button
                  type="button"
                  onClick={() => setPoolSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1.5 p-0.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Functional Filter & Sort Toolbar */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <select
                  value={effectiveSlotFilter}
                  onChange={(e) => setSlotFilter(e.target.value)}
                  aria-label="Filter by slot"
                  className="text-[11px] border border-slate-200 rounded px-1.5 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
                >
                  <option value="ALL">All slots</option>
                  {availableSlotOptions.map((s) => (
                    <option key={s} value={s}>
                      Slot {s}
                    </option>
                  ))}
                </select>
                {[
                  { active: onlyEligible, toggle: () => setOnlyEligible((v) => !v), label: 'Eligible' },
                  { active: onlyNoClash, toggle: () => setOnlyNoClash((v) => !v), label: 'No clash' },
                  { active: hideAdded, toggle: () => setHideAdded((v) => !v), label: 'Hide added / done' }
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.toggle}
                    className={`px-2 py-1 rounded text-[11px] font-medium border transition ${
                      chip.active
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort courses"
                  className="text-[11px] border border-slate-200 rounded px-1.5 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-400"
                >
                  <option value="code">Sort: Code</option>
                  <option value="title">Sort: Title</option>
                  <option value="credits">Sort: Credits</option>
                  <option value="slot">Sort: Slot</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span className="tabular-nums">
                Showing {displayedPool.length} of {filteredPool.length}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="font-medium text-slate-600 hover:text-slate-900 underline underline-offset-2"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {showPoolForm && (
            <form
              onSubmit={handleAddToPool}
              className="p-3 bg-slate-50 border-b border-slate-200 space-y-2"
            >
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
                <input
                  placeholder="Code (e.g. CS5658)"
                  value={poolForm.code}
                  onChange={(e) => setPoolForm({ ...poolForm, code: e.target.value.toUpperCase() })}
                  className="col-span-2 sm:col-span-4 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white"
                />
                <input
                  placeholder="Title"
                  value={poolForm.title}
                  onChange={(e) => setPoolForm({ ...poolForm, title: e.target.value })}
                  className="col-span-4 sm:col-span-8 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white"
                />
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
                <input
                  placeholder="Slot"
                  value={poolForm.slot}
                  onChange={(e) => setPoolForm({ ...poolForm, slot: e.target.value.toUpperCase() })}
                  className="col-span-2 sm:col-span-2 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white font-mono"
                />
                <input
                  placeholder="Room"
                  value={poolForm.room || ''}
                  onChange={(e) => setPoolForm({ ...poolForm, room: e.target.value })}
                  className="col-span-2 sm:col-span-3 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white"
                />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="Cr"
                  value={poolForm.credits}
                  onChange={(e) => setPoolForm({ ...poolForm, credits: e.target.value })}
                  className="col-span-2 sm:col-span-2 text-xs border border-slate-200 rounded px-1.5 py-2 sm:py-1.5 bg-white text-center tabular-nums"
                />
                <input
                  placeholder="Instructor"
                  value={poolForm.instructor}
                  onChange={(e) => setPoolForm({ ...poolForm, instructor: e.target.value })}
                  className="col-span-4 sm:col-span-3 text-xs border border-slate-200 rounded px-2 py-2 sm:py-1.5 bg-white"
                />
                <button
                  type="submit"
                  className="col-span-2 sm:col-span-2 py-2 sm:py-1.5 text-xs font-medium bg-slate-900 text-white rounded hover:bg-slate-800"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="max-h-[60vh] lg:max-h-[460px] overflow-y-auto divide-y divide-slate-100">
            {displayedPool.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <BookOpen className="w-6 h-6 text-slate-300 mx-auto" />
                <div className="text-xs font-medium text-slate-600">
                  No matching {poolCategory === 'ALL' ? 'courses' : poolCategory} found for{' '}
                  {focusedSem.term} Sem ({userBranch}).
                </div>
                <div className="text-[11px] text-slate-400">
                  {hasActiveFilters
                    ? 'Try resetting your filters or search query.'
                    : 'Upload an .xlsx file or add courses manually.'}
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-1 px-2.5 py-1 rounded border border-slate-200 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              displayedPool.map(({ item, prereqEval, clashes, alreadyAdded, completedSem }) => {
                const isUnavailable = alreadyAdded || Boolean(completedSem);

                const displayCat =
                  poolCategory !== 'ALL' && item.eligibleCategories?.includes(poolCategory)
                    ? poolCategory
                    : item.resolvedCategory || item.category;
                const catStyle =
                  displayCat === 'PME'
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : displayCat === 'OE'
                      ? 'bg-sky-50 text-sky-700 border-sky-200'
                      : displayCat === 'HSE'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                const itemToAdd = { ...item, category: displayCat, resolvedCategory: displayCat };

                return (
                  <div
                    key={`${item.code}-${item.title}-${item.term}-${item.category}-${item.branch || ''}`}
                    draggable={!isUnavailable}
                    onDragStart={(e) => {
                      if (isUnavailable) {
                        e.preventDefault();
                        return;
                      }
                      e.dataTransfer.setData('application/json', JSON.stringify(itemToAdd));
                    }}
                    className={`px-2.5 py-2 flex items-start justify-between gap-2 transition ${
                      isUnavailable
                        ? 'opacity-45 bg-slate-50/70'
                        : 'hover:bg-slate-50 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <GripVertical className="hidden lg:block w-3.5 h-3.5 text-slate-300 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900 flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[11px] text-slate-500">
                            {item.code}
                          </span>
                          <span>{item.title}</span>
                          <span className={`px-1.5 py-0 text-[9px] font-semibold rounded border ${catStyle}`}>
                            {displayCat}
                            {item.sourceBranch
                              ? ` · ${item.sourceBranch}`
                              : displayCat === 'OE' && item.resolvedCategory !== 'OE'
                                ? ` · ${item.resolvedCategory}`
                                : ''}
                          </span>
                          {item.isPassFail && (
                            <span className="px-1 py-0 text-[9px] rounded bg-slate-100 text-slate-600 border border-slate-200">
                              Y/N
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {item.ltpc} • {item.credits} cr • Slot {item.slot}
                          {item.room && item.room !== '-' ? ` • ${item.room}` : ''}
                          {item.instructor && item.instructor !== '-'
                            ? ` • ${item.instructor}`
                            : ''}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px]">
                          {alreadyAdded && (
                            <span className="inline-flex items-center gap-0.5 text-slate-500 font-medium">
                              <CheckCircle2 className="w-3 h-3" /> Added to semester
                            </span>
                          )}
                          {completedSem && (
                            <span className="inline-flex items-center gap-0.5 text-slate-500 font-medium">
                              <CheckCircle2 className="w-3 h-3" /> Finished in {completedSem}
                            </span>
                          )}
                          {!isUnavailable && clashes.length > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-rose-700 font-medium">
                              <AlertTriangle className="w-3 h-3" /> Slot clash: {clashes.join(', ')}
                            </span>
                          )}
                          {prereqEval.hasPrereqs &&
                            (prereqEval.met ? (
                              <span
                                className="inline-flex items-center gap-0.5 text-emerald-700"
                                title={item.prereqText || undefined}
                              >
                                <CheckCircle2 className="w-3 h-3" /> Prereqs met
                              </span>
                            ) : (
                              <span
                                className="inline-flex items-center gap-1 flex-wrap text-amber-700"
                                title={item.prereqText || undefined}
                              >
                                <AlertCircle className="w-3 h-3 shrink-0" /> Missing:
                                {prereqEval.missingClauses.map((clause, idx) => {
                                  const tip = clause.codes
                                    .map((code) =>
                                      codeTitleMap[code.toUpperCase()]
                                        ? `${code} — ${codeTitleMap[code.toUpperCase()]}`
                                        : code
                                    )
                                    .join('\n');
                                  const hasAnyName = clause.codes.some(
                                    (code) => codeTitleMap[code.toUpperCase()]
                                  );
                                  return (
                                    <span
                                      key={clause.label}
                                      title={tip}
                                      className={
                                        hasAnyName
                                          ? 'underline decoration-dotted underline-offset-2 cursor-help'
                                          : ''
                                      }
                                    >
                                      {clause.label}
                                      {idx < prereqEval.missingClauses.length - 1 ? ' &' : ''}
                                    </span>
                                  );
                                })}
                              </span>
                            ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        disabled={isUnavailable}
                        onClick={() => addCourseToSem(focusedSem.id, itemToAdd)}
                        className={`px-2.5 py-1.5 sm:px-2 sm:py-1 text-[11px] font-medium rounded border transition ${
                          isUnavailable
                            ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'border-slate-200 hover:bg-slate-900 hover:text-white active:bg-slate-900 active:text-white'
                        }`}
                      >
                        {alreadyAdded ? 'Added' : completedSem ? 'Done' : '+ Add'}
                      </button>
                      {!item._builtin && (
                        <button
                          onClick={() => handleRemoveFromPool(item.code, item.term)}
                          className="p-1 text-slate-300 hover:text-red-500"
                          title="Remove from pool"
                          aria-label={`Remove ${item.code} from pool`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Compact Weekly Timetable Preview */}
      <div className="pt-2">
        <TimetableMiniGrid courses={focusedSem?.courses || []} theme={theme} />
      </div>
    </div>
  );
}
