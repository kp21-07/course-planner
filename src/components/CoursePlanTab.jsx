import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, ChevronRight, ChevronDown, GripVertical, Printer } from 'lucide-react';
import { CATEGORIES, GRADE_POINTS, GRADE_STYLES } from '../constants';
import { calcSGPA, isNptelCourse } from '../utils/grades';

/**
 * Course Plan Tab:
 * - Single-column stacked semester tables with aligned fixed columns
 * - Inline-editable Code, Title, LTPC, Credits, Category, and Grade
 * - Checkboxes and delete actions accessible on both desktop and touch devices
 * - Add / remove semesters
 * - Dedicated side SGPA card per semester + sticky CGPA summary sidebar
 */
export default function CoursePlanTab({
  activePlan,
  metrics,
  categories = CATEGORIES,
  gradePoints = GRADE_POINTS,
  toggleSemesterEnabled,
  toggleCourseEnabled,
  updateCourseField,
  removeCourse,
  reorderCourse,
  addSemester,
  removeSemester,
  setFocusedSemId
}) {
  const [collapsedSems, setCollapsedSems] = useState({});
  const [expandedCourseId, setExpandedCourseId] = useState(null);
  const [dragState, setDragState] = useState(null); // { semId, index }
  const [dragOver, setDragOver] = useState(null); // { semId, index }
  const summaryRef = useRef(null);
  const [summaryInView, setSummaryInView] = useState(false);

  useEffect(() => {
    const el = summaryRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setSummaryInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const toggleCollapse = (semId, currentlyCollapsed) => {
    setCollapsedSems((prev) => ({ ...prev, [semId]: !currentlyCollapsed }));
  };
  const totalTargetCredits = categories.reduce((sum, c) => sum + Number(c.target || 0), 0);

  // Estimated category completion includes every ticked course across ALL semesters,
  // regardless of whether the semester checkbox itself is ticked.
  const estimatedCategories = useMemo(() => {
    const totals = {};
    categories.forEach((c) => {
      totals[c.code] = 0;
    });
    let totalCredits = 0;
    (activePlan?.semesters || []).forEach((sem) => {
      (sem.courses || []).forEach((c) => {
        if (c.enabled === false || c.grade === 'N') return;
        const cr = Number(c.credits || 0);
        if (totals[c.category] !== undefined) {
          totals[c.category] += cr;
          totalCredits += cr;
        }
      });
    });
    return { totals, totalCredits };
  }, [activePlan, categories]);

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* LEFT: Semester Tables + Side SGPA Cards */}
      <div className="flex-1 min-w-0 w-full space-y-4">
        {(activePlan?.semesters || []).map((sem) => {
          const sgpa = calcSGPA(sem.courses, gradePoints);
          const totalCr = sem.courses.reduce(
            (acc, c) =>
              c.enabled === false || c.grade === 'N' ? acc : acc + Number(c.credits || 0),
            0
          );
          const totalPts = sem.courses.reduce((acc, c) => {
            if (c.enabled === false || isNptelCourse(c) || c.grade === 'Y') return acc;
            const gp = gradePoints[c.grade];
            if (gp === undefined || gp === null || c.grade === 'N') return acc;
            return acc + gp * Number(c.credits || 0);
          }, 0);
          const semLabel = sem.name.replace('SEMESTER ', 'SGPA ');
          // Automatically collapse non-draft (enabled) semesters unless toggled manually.
          const isCollapsed = collapsedSems[sem.id] ?? sem.enabled;

          return (
            <div key={sem.id} className="flex flex-col sm:flex-row gap-3 items-stretch">
              {/* Semester Table */}
              <div
                className={`flex-1 min-w-0 border rounded-lg overflow-hidden flex flex-col transition ${
                  sem.enabled
                    ? 'border-slate-200 bg-white'
                    : 'border-dashed border-slate-300 bg-slate-50/70'
                }`}
              >
                <div
                  className={`px-2.5 sm:px-3.5 py-2 sm:py-2.5 bg-slate-50 flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap transition-colors ${
                    isCollapsed ? '' : 'border-b border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleCollapse(sem.id, isCollapsed)}
                      title={isCollapsed ? `Expand ${sem.name}` : `Collapse ${sem.name}`}
                      aria-label={isCollapsed ? `Expand ${sem.name}` : `Collapse ${sem.name}`}
                      aria-expanded={!isCollapsed}
                      className="p-0.5 -ml-0.5 text-slate-400 hover:text-slate-800 rounded transition shrink-0"
                    >
                      <ChevronRight
                        className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                          isCollapsed ? 'rotate-0' : 'rotate-90'
                        }`}
                      />
                    </button>
                    <input
                      type="checkbox"
                      checked={sem.enabled}
                      onChange={() => toggleSemesterEnabled(sem.id)}
                      className="w-3.5 h-3.5 accent-slate-900 rounded cursor-pointer shrink-0"
                      title="Include semester in CGPA & category totals"
                      aria-label={`Include ${sem.name} in CGPA`}
                    />
                    <button
                      type="button"
                      onClick={() => toggleCollapse(sem.id, isCollapsed)}
                      className="text-xs font-bold text-slate-900 whitespace-nowrap hover:underline shrink-0"
                    >
                      <span className="sm:hidden">{sem.name.replace('SEMESTER ', 'Sem ')}</span>
                      <span className="hidden sm:inline">{sem.name}</span>
                    </button>
                    <span className="hidden sm:inline text-[10px] text-slate-400 font-medium shrink-0">
                      {sem.term}
                    </span>
                    {!sem.enabled && (
                      <span className="px-1.5 py-0.5 text-[9px] sm:text-[10px] font-medium rounded bg-slate-200 text-slate-600 shrink-0">
                        Draft
                      </span>
                    )}
                    {isCollapsed && (
                      <span className="text-[10px] sm:text-[11px] text-slate-500 tabular-nums truncate">
                        <span className="sm:hidden">· {totalCr} cr</span>
                        <span className="hidden sm:inline">
                          · {sem.courses.length} course{sem.courses.length !== 1 ? 's' : ''} · {totalCr} cr
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    {isCollapsed && (
                      <span className="animate-tab-in px-1.5 sm:px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] sm:text-[11px] font-semibold tabular-nums text-slate-700 whitespace-nowrap">
                        {sgpa.toFixed(2)}
                      </span>
                    )}
                    {(activePlan?.semesters?.length || 0) > 1 && (
                      <button
                        onClick={() => removeSemester(sem.id)}
                        title={`Remove ${sem.name}`}
                        aria-label={`Remove ${sem.name}`}
                        className="p-1 text-slate-400 hover:text-red-600 rounded transition shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="collapse-grid" data-open={!isCollapsed}>
                  <div className="collapse-inner">
                    {/* Mobile compact course rows (< md) — tap row to edit details */}
                    <div className="md:hidden divide-y divide-slate-100">
                      {sem.courses.map((c) => {
                        const enabled = c.enabled !== false;
                        const nptel = isNptelCourse(c);
                        const gp = gradePoints[c.grade];
                        const pts =
                          !enabled || nptel || c.grade === 'Y' || gp == null
                            ? '—'
                            : gp * Number(c.credits || 0);
                        const isExpanded = expandedCourseId === c.id;
                        return (
                          <div
                            key={c.id}
                            className={enabled ? 'bg-white' : 'bg-slate-50/70 opacity-65'}
                          >
                            {/* Single compact row */}
                            <div className="px-2.5 py-2 flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={enabled}
                                onChange={() => toggleCourseEnabled(sem.id, c.id)}
                                className="w-3.5 h-3.5 accent-slate-900 rounded cursor-pointer shrink-0"
                                title="Include course in SGPA/CGPA"
                                aria-label={`Include ${c.title} in SGPA`}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedCourseId(isExpanded ? null : c.id)
                                }
                                className="flex-1 min-w-0 text-left flex items-center gap-1.5"
                                aria-expanded={isExpanded}
                              >
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1 min-w-0">
                                    <span className="text-xs font-medium text-slate-900 truncate leading-tight">
                                      {c.title || 'Untitled Course'}
                                    </span>
                                    {nptel && (
                                      <span className="shrink-0 px-1 py-0 text-[8px] font-semibold rounded bg-amber-50 text-amber-700 border border-amber-200 leading-tight">
                                        P/F
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-500 leading-tight mt-0.5 truncate tabular-nums">
                                    <span className="font-mono">{c.code || '—'}</span>
                                    <span className="mx-1 text-slate-300">·</span>
                                    <span>{c.category}</span>
                                    <span className="mx-1 text-slate-300">·</span>
                                    <span>{c.credits} cr</span>
                                    <span className="mx-1 text-slate-300">·</span>
                                    <span>{pts} pts</span>
                                  </div>
                                </div>
                                <ChevronRight
                                  className={`w-3.5 h-3.5 text-slate-300 shrink-0 transition-transform duration-150 ${
                                    isExpanded ? 'rotate-90 text-slate-500' : ''
                                  }`}
                                />
                              </button>
                              <select
                                value={c.grade}
                                aria-label={`Grade for ${c.title}`}
                                onChange={(e) =>
                                  updateCourseField(sem.id, c.id, 'grade', e.target.value)
                                }
                                className={`w-[54px] shrink-0 text-[11px] font-semibold border rounded px-1 py-0.5 text-center cursor-pointer focus:outline-none ${
                                  GRADE_STYLES[c.grade] ||
                                  'bg-white text-slate-700 border-slate-200'
                                }`}
                              >
                                {Object.keys(gradePoints).map((g) => (
                                  <option key={g} value={g} className="bg-white text-slate-900">
                                    {g === 'Y' ? 'Y (P)' : g === 'N' ? 'N (F)' : g}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Expanded inline editor */}
                            {isExpanded && (
                              <div className="px-3 pb-2.5 pt-1.5 bg-slate-50/70 border-t border-slate-100 space-y-2">
                                <div className="grid grid-cols-12 gap-1.5">
                                  <input
                                    value={c.code || ''}
                                    placeholder="CODE"
                                    aria-label="Course code"
                                    onChange={(e) =>
                                      updateCourseField(
                                        sem.id,
                                        c.id,
                                        'code',
                                        e.target.value.toUpperCase()
                                      )
                                    }
                                    className="col-span-4 font-mono text-[11px] text-slate-800 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                  <input
                                    value={c.title}
                                    placeholder="Course title"
                                    aria-label="Course title"
                                    onChange={(e) =>
                                      updateCourseField(sem.id, c.id, 'title', e.target.value)
                                    }
                                    className="col-span-8 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                </div>
                                <div className="grid grid-cols-12 gap-1.5 items-center">
                                  <select
                                    value={c.category}
                                    aria-label={`Category for ${c.title}`}
                                    onChange={(e) =>
                                      updateCourseField(sem.id, c.id, 'category', e.target.value)
                                    }
                                    className="col-span-4 text-[11px] font-medium bg-white text-slate-700 border border-slate-200 rounded px-1.5 py-1 focus:outline-none"
                                  >
                                    {categories.map((cat) => (
                                      <option key={cat.code} value={cat.code} className="bg-white text-slate-900">
                                        {cat.code}
                                      </option>
                                    ))}
                                    {c.category && !categories.some((cat) => cat.code === c.category) && (
                                      <option value={c.category} className="bg-white text-slate-900">
                                        {c.category}
                                      </option>
                                    )}
                                  </select>
                                  <input
                                    value={c.ltpc || ''}
                                    placeholder="LTPC"
                                    aria-label={`LTPC for ${c.title}`}
                                    onChange={(e) =>
                                      updateCourseField(sem.id, c.id, 'ltpc', e.target.value)
                                    }
                                    className="col-span-4 font-mono text-[10px] text-slate-600 bg-white border border-slate-200 rounded px-1.5 py-1 text-center focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    value={c.credits}
                                    aria-label={`Credits for ${c.title}`}
                                    onChange={(e) =>
                                      updateCourseField(sem.id, c.id, 'credits', e.target.value)
                                    }
                                    className="col-span-2 text-[11px] text-right tabular-nums text-slate-700 bg-white border border-slate-200 rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setExpandedCourseId(null);
                                      removeCourse(sem.id, c.id);
                                    }}
                                    className="col-span-2 inline-flex items-center justify-center p-1 text-red-500 hover:bg-red-50 border border-slate-200 bg-white rounded"
                                    title="Delete course"
                                    aria-label={`Delete ${c.title}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {!sem.enabled && (
                        <div className="px-3 py-2 bg-slate-50/40">
                          <button
                            onClick={() => setFocusedSemId(sem.id)}
                            className="w-full py-2 inline-flex items-center justify-center gap-1 rounded-md border border-dashed border-slate-300 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add course
                          </button>
                        </div>
                      )}

                      <div className="px-3 py-2 bg-slate-50/80 border-t border-slate-200 flex items-center justify-between text-[11px] font-semibold text-slate-800 tabular-nums">
                        <span className="uppercase tracking-wider text-slate-500">Total</span>
                        <span>
                          {totalCr} cr · {totalPts} pts
                        </span>
                      </div>
                    </div>

                    {/* Tablet & Desktop inline-editable table (md+) */}
                    <div className="hidden md:flex overflow-x-auto flex-1 flex-col">
                  <table className="w-full min-w-[580px] table-fixed text-xs text-left flex-1">
                    <colgroup>
                      <col className="w-11" />
                      <col className="w-[82px]" />
                      <col />
                      <col className="w-[72px]" />
                      <col className="w-[72px]" />
                      <col className="w-[46px]" />
                      <col className="w-[72px]" />
                      <col className="w-[48px]" />
                      <col className="w-9" />
                    </colgroup>
                    <thead className="bg-white border-b border-slate-100 text-[11px] text-slate-500">
                      <tr>
                        <th className="px-2 py-2"></th>
                        <th className="px-2 py-2 font-medium">Code</th>
                        <th className="px-2 py-2 font-medium">Course Title</th>
                        <th className="px-2 py-2 font-medium">Cat</th>
                        <th className="px-2 py-2 font-medium">LTPC</th>
                        <th className="px-2 py-2 font-medium text-right">Cr</th>
                        <th className="px-2 py-2 font-medium text-center">Grade</th>
                        <th className="px-2 py-2 font-medium text-right">Pts</th>
                        <th className="px-1.5 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sem.courses.map((c, idx) => {
                        const enabled = c.enabled !== false;
                        const nptel = isNptelCourse(c);
                        const gp = gradePoints[c.grade];
                        const pts =
                          !enabled || nptel || c.grade === 'Y' || gp == null
                            ? '—'
                            : gp * Number(c.credits || 0);
                        const isDragging =
                          dragState?.semId === sem.id && dragState?.index === idx;
                        const isDropTarget =
                          dragOver?.semId === sem.id &&
                          dragOver?.index === idx &&
                          dragState?.index !== idx;
                        return (
                          <tr
                            key={c.id}
                            draggable
                            onDragStart={(e) => {
                              setDragState({ semId: sem.id, index: idx });
                              e.dataTransfer.effectAllowed = 'move';
                              e.dataTransfer.setData('text/plain', String(idx));
                            }}
                            onDragOver={(e) => {
                              if (!dragState || dragState.semId !== sem.id) return;
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragOver?.semId !== sem.id || dragOver?.index !== idx) {
                                setDragOver({ semId: sem.id, index: idx });
                              }
                            }}
                            onDrop={(e) => {
                              if (!dragState || dragState.semId !== sem.id) return;
                              e.preventDefault();
                              reorderCourse?.(sem.id, dragState.index, idx);
                              setDragState(null);
                              setDragOver(null);
                            }}
                            onDragEnd={() => {
                              setDragState(null);
                              setDragOver(null);
                            }}
                            className={`group transition-colors ${
                              enabled ? 'hover:bg-slate-50/70' : 'opacity-60 bg-slate-50'
                            } ${isDragging ? 'opacity-40' : ''} ${
                              isDropTarget ? 'border-t-2 border-t-slate-900 bg-slate-50' : ''
                            }`}
                          >
                            <td className="px-1.5 py-1.5">
                              <div className="flex items-center gap-0.5">
                                <span
                                  title="Drag to reorder"
                                  className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 opacity-60 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0"
                                >
                                  <GripVertical className="w-3 h-3" />
                                </span>
                                <input
                                  type="checkbox"
                                  checked={enabled}
                                  onChange={() => toggleCourseEnabled(sem.id, c.id)}
                                  className={`w-3.5 h-3.5 accent-slate-900 rounded cursor-pointer transition-opacity ${
                                    enabled
                                      ? 'opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100'
                                      : 'opacity-80 sm:opacity-70 sm:group-hover:opacity-100'
                                  }`}
                                  title="Include course in SGPA/CGPA"
                                  aria-label={`Include ${c.title} in SGPA`}
                                />
                              </div>
                            </td>
                            <td className="px-1.5 py-1 font-mono text-[11px] text-slate-700">
                              <input
                                value={c.code || ''}
                                placeholder="—"
                                onChange={(e) =>
                                  updateCourseField(
                                    sem.id,
                                    c.id,
                                    'code',
                                    e.target.value.toUpperCase()
                                  )
                                }
                                className="w-full bg-transparent px-1 py-0.5 rounded border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white focus:outline-none truncate"
                              />
                            </td>
                            <td className="px-1.5 py-1 font-medium text-slate-900">
                              <div className="flex items-center gap-1 min-w-0">
                                <input
                                  value={c.title}
                                  onChange={(e) =>
                                    updateCourseField(sem.id, c.id, 'title', e.target.value)
                                  }
                                  className="w-full min-w-0 bg-transparent px-1 py-0.5 rounded border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white focus:outline-none truncate"
                                  title={c.title}
                                />
                                {nptel && (
                                  <span className="shrink-0 px-1 py-0.5 text-[9px] rounded bg-amber-50 text-amber-700 border border-amber-200">
                                    P/F
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-2 py-1.5">
                              <select
                                value={c.category}
                                onChange={(e) =>
                                  updateCourseField(sem.id, c.id, 'category', e.target.value)
                                }
                                className="w-full text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200 rounded px-1 py-0.5 cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-400"
                              >
                                {categories.map((cat) => (
                                  <option
                                    key={cat.code}
                                    value={cat.code}
                                    className="bg-white text-slate-900"
                                  >
                                    {cat.code}
                                  </option>
                                ))}
                                {c.category && !categories.some((cat) => cat.code === c.category) && (
                                  <option value={c.category} className="bg-white text-slate-900">
                                    {c.category}
                                  </option>
                                )}
                              </select>
                            </td>
                            <td className="px-1.5 py-1 font-mono text-[10px] text-slate-500">
                              <input
                                value={c.ltpc || ''}
                                onChange={(e) =>
                                  updateCourseField(sem.id, c.id, 'ltpc', e.target.value)
                                }
                                className="w-full bg-transparent px-1 py-0.5 rounded border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white focus:outline-none truncate"
                              />
                            </td>
                            <td className="px-1 py-1 text-right tabular-nums text-slate-700">
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={c.credits}
                                onChange={(e) =>
                                  updateCourseField(sem.id, c.id, 'credits', e.target.value)
                                }
                                className="w-full text-right bg-transparent px-1 py-0.5 rounded border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white focus:outline-none"
                              />
                            </td>
                            <td className="px-1.5 py-1.5 text-center">
                              <select
                                value={c.grade}
                                onChange={(e) =>
                                  updateCourseField(sem.id, c.id, 'grade', e.target.value)
                                }
                                className={`w-full text-[11px] font-semibold border rounded px-1 py-0.5 text-center cursor-pointer focus:outline-none ${
                                  GRADE_STYLES[c.grade] ||
                                  'bg-white text-slate-700 border-slate-200'
                                }`}
                              >
                                {Object.keys(gradePoints).map((g) => (
                                  <option
                                    key={g}
                                    value={g}
                                    className="bg-white text-slate-900"
                                  >
                                    {g === 'Y' ? 'Y (P)' : g === 'N' ? 'N (F)' : g}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-2 py-1.5 text-right tabular-nums font-medium text-slate-700">
                              {pts}
                            </td>
                            <td className="px-1.5 py-1.5 text-right">
                              <button
                                onClick={() => removeCourse(sem.id, c.id)}
                                className="p-0.5 text-slate-400 hover:text-red-600 rounded opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                title="Delete course"
                                aria-label={`Delete ${c.title}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {!sem.enabled && (
                        <tr className="bg-slate-50/40">
                          <td colSpan={9} className="px-2.5 py-1.5">
                            <button
                              onClick={() => setFocusedSemId(sem.id)}
                              className="w-full py-1 inline-flex items-center justify-center gap-1 rounded-md border border-dashed border-slate-300 text-[11px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-400 transition"
                            >
                              <Plus className="w-3 h-3" /> Add course
                            </button>
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot className="bg-slate-50/80 border-t border-slate-200 font-semibold text-slate-900 mt-auto">
                      <tr>
                        <td
                          colSpan={5}
                          className="px-2.5 py-2 text-[11px] uppercase tracking-wider text-slate-500"
                        >
                          Total
                        </td>
                        <td className="px-2 py-2 text-right tabular-nums text-xs">
                          {totalCr}
                        </td>
                        <td className="px-1.5 py-2"></td>
                        <td className="px-2 py-2 text-right tabular-nums text-xs">
                          {totalPts}
                        </td>
                        <td className="px-1.5 py-2"></td>
                      </tr>
                    </tfoot>
                  </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Side SGPA Card (collapses with semester) */}
              {!isCollapsed && (
                <div
                  className={`animate-tab-in sm:w-32 shrink-0 border rounded-lg p-3 flex sm:flex-col items-center justify-between sm:justify-center text-center transition ${
                    sem.enabled
                      ? 'border-slate-200 bg-slate-50/70'
                      : 'border-dashed border-slate-300 bg-slate-50/40 opacity-75'
                  }`}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {semLabel}
                  </div>
                  <div className="sm:mt-1 text-2xl font-bold tabular-nums text-slate-900">
                    {sgpa.toFixed(2)}
                  </div>
                  <div className="sm:mt-1 text-[10px] text-slate-400 tabular-nums">
                    {totalCr} cr • {totalPts} pts
                  </div>
                </div>
              )}
            </div>
          );
        })}

        <button
          onClick={addSemester}
          className="w-full py-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 transition"
        >
          <Plus className="w-3.5 h-3.5" /> Add Semester
        </button>
      </div>

      {/* RIGHT: Sticky Fixed CGPA Sidebar */}
      <aside className="w-full lg:w-48 xl:w-52 shrink-0 lg:sticky lg:top-28 space-y-3 pb-14 lg:pb-0">
        <div
          ref={summaryRef}
          className="border border-slate-200 rounded-xl bg-white p-4 text-center shadow-sm scroll-mt-24"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            CGPA
          </div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-slate-900">
            {metrics.cgpa.toFixed(2)}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Credits</span>
            <span className="font-semibold tabular-nums text-slate-800">
              {metrics.totalEarnedCr}/{totalTargetCredits}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Graded Sems</span>
            <span className="font-semibold tabular-nums text-slate-800">
              {metrics.gradedSemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            title="Print / Save PDF course plan transcript"
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition print:hidden"
          >
            <Printer className="w-3.5 h-3.5" /> Print Course Plan
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
          <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Semester Summary
          </div>
          <div className="grid grid-cols-[1fr_auto_auto] gap-3 px-3 py-1 bg-slate-50/50 border-b border-slate-100 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Sem</span>
            <span className="w-9 text-right">SGPA</span>
            <span className="w-9 text-right">CGPA</span>
          </div>
          <div className="divide-y divide-slate-100">
            {(activePlan?.semesters || []).map((sem) => {
              const sgpa = calcSGPA(sem.courses, gradePoints);
              const cumCgpa = metrics.cumCgpaBySemId?.[sem.id];
              const predCgpa = metrics.predCgpaBySemId?.[sem.id];
              const showPredicted = !sem.enabled && predCgpa !== undefined;
              return (
                <div
                  key={sem.id}
                  className={`px-3 py-1.5 grid grid-cols-[1fr_auto_auto] gap-3 items-center text-xs ${
                    sem.enabled ? 'text-slate-800' : 'text-slate-400'
                  }`}
                >
                  <span className="text-[11px] font-medium truncate">
                    {sem.name.replace('SEMESTER ', 'Sem ')}
                  </span>
                  <span className="w-9 text-right font-semibold tabular-nums text-[11px]">
                    {sgpa.toFixed(2)}
                  </span>
                  <span
                    title={
                      showPredicted
                        ? 'Predicted cumulative CGPA including draft courses (best grades counted per category)'
                        : cumCgpa !== undefined
                          ? 'Cumulative CGPA'
                          : undefined
                    }
                    className={`w-9 text-right tabular-nums text-[11px] ${
                      cumCgpa !== undefined
                        ? 'font-semibold text-emerald-700'
                        : showPredicted
                          ? 'italic text-slate-500'
                          : 'text-slate-300'
                    }`}
                  >
                    {cumCgpa !== undefined
                      ? cumCgpa.toFixed(2)
                      : showPredicted
                        ? predCgpa.toFixed(2)
                        : '—'}
                  </span>
                </div>
              );
            })}
          </div>
          {((activePlan?.semesters || []).some((s) => !s.enabled) || metrics.hasCappedCategory) && (
            <div className="px-3 py-1.5 bg-slate-50/60 border-t border-slate-100 text-[9px] text-slate-400 leading-snug">
              Draft CGPA is predicted using the best grades up to each category target.
            </div>
          )}
        </div>
        <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
          <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500 flex items-center justify-between gap-2">
            <span>Category Completion</span>
            <span className="tabular-nums text-slate-700 normal-case font-semibold">
              {estimatedCategories.totalCredits}/{totalTargetCredits}
            </span>
          </div>
          <div className="p-3 space-y-2">
            {categories.map((cat) => {
              const est = estimatedCategories.totals[cat.code] || 0;
              const target = Number(cat.target || 0);
              const pct = target > 0 ? Math.min(100, (est / target) * 100) : 0;
              const complete = target > 0 && est >= target;
              return (
                <div key={cat.code} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-slate-700" title={cat.name}>
                      {cat.code}
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        complete ? 'text-emerald-700' : 'text-slate-700'
                      }`}
                    >
                      {est}
                      <span className="text-slate-400 font-normal">/{target}</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ease-out ${
                        complete ? 'bg-emerald-500' : 'bg-slate-800'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
						{((activePlan?.semesters || []).some((s) => !s.enabled) || metrics.hasCappedCategory) && (
							<div className="px-3 py-1.5 bg-slate-50/60 border-t border-slate-100 text-[9px] text-slate-400 leading-snug">
								Includes courses from draft semesters.
							</div>
						)}
					</div>
        </div>
      </aside>

      {/* Mobile sticky brief CGPA / Credits / Print bar — collapses away once full summary card is in view */}
      <div
        aria-hidden={summaryInView}
        className={`lg:hidden fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] md:bottom-3 z-20 px-3 pointer-events-none transition-all duration-200 ease-out print:hidden ${
          summaryInView
            ? 'opacity-0 translate-y-3'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <div
          className={`max-w-md mx-auto bg-white/95 backdrop-blur border border-slate-200 rounded-xl shadow-md px-3 py-2 flex items-center justify-between gap-2 ${
            summaryInView ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <button
            type="button"
            onClick={() =>
              summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="flex-1 min-w-0 flex items-center gap-3 text-left"
            aria-label="Scroll to full CGPA summary"
          >
            <div className="flex items-baseline gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                CGPA
              </span>
              <span className="text-base font-bold tabular-nums text-slate-900">
                {metrics.cgpa.toFixed(2)}
              </span>
            </div>
            <div className="h-4 w-px bg-slate-200 shrink-0" />
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Cr
              </span>
              <span className="text-xs font-semibold tabular-nums text-slate-800 truncate">
                {metrics.totalEarnedCr}/{totalTargetCredits}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-auto" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            title="Print / Save PDF course plan transcript"
            aria-label="Print course plan"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-medium text-slate-700 shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}
