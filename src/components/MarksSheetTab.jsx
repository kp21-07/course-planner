import React, { useState } from 'react';
import { Plus, Trash2, Target, Printer, ChevronRight } from 'lucide-react';
import { GRADE_POINTS, GRADE_CUTOFFS, GRADE_STYLES } from '../constants';
import { calcWeightedTotal, calcTotalWeight, calcNeededPercent, estimateGrade } from '../utils/grades';

/**
 * Marks Sheet Tab:
 * - Semester switcher bar
 * - Per-course weighted mark breakdown table
 * - Total weight indicator (warns when !== 100%)
 * - "What score do I need?" target grade estimator for Pred rows
 * - Pred vs Given toggle pill that highlights predicted rows in soft amber
 * - Bidirectional grade syncing with the active Course Plan
 */
export default function MarksSheetTab({
  activePlan,
  userBranch,
  marks,
  marksSemId,
  setMarksSemId,
  gradePoints = GRADE_POINTS,
  gradeCutoffs = GRADE_CUTOFFS,
  defaultTargetGrade = 'A',
  updateCourseGrade,
  addMarkComponent,
  updateMarkComponent,
  removeMarkComponent
}) {
  const [targetGrades, setTargetGrades] = useState({});
  const [expandedRowKey, setExpandedRowKey] = useState(null);
  const [collapsedCourses, setCollapsedCourses] = useState({});
  const [editingDateKey, setEditingDateKey] = useState(null);

  const toggleCourseCollapsed = (courseId) => {
    setCollapsedCourses((prev) => ({ ...prev, [courseId]: !prev[courseId] }));
  };

  const marksSemester =
    (activePlan?.semesters || []).find((s) => s.id === marksSemId) ||
    activePlan?.semesters?.[0];
  const isDraftSem = marksSemester ? !marksSemester.enabled : false;

  const formatScoreExample = (roundedPct) => {
    const val = Math.round((roundedPct / 100) * 50 * 10) / 10;
    return Number.isInteger(val) ? String(val) : val.toFixed(1).replace(/\.0$/, '');
  };

  const cutoffGradeKeys = ['S', 'A', 'B', 'C', 'D', 'E'];

  return (
    <div className="space-y-4 print:space-y-3">
      {/* Print-only Header */}
      <div className="hidden print:flex items-end justify-between border-b-2 border-slate-900 pb-2 mb-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            {marksSemester?.name} Marks Sheet
          </h1>
          <div className="text-[11px] text-slate-600">
            {userBranch ? `${userBranch} · ` : ''}
            {activePlan?.name || ''}
          </div>
        </div>
      </div>

      {/* Sem Switcher & Print Button */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 print:hidden">
        {/* Mobile semester dropdown */}
        <select
          value={marksSemId}
          onChange={(e) => setMarksSemId(e.target.value)}
          aria-label="Select semester"
          className="sm:hidden flex-1 min-w-0 text-xs font-medium border border-slate-200 rounded-md px-2.5 py-2 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
        >
          {(activePlan?.semesters || []).map((sem) => (
            <option key={sem.id} value={sem.id}>
              {sem.name.replace('SEMESTER ', 'Semester ')}
            </option>
          ))}
        </select>

        {/* Tablet & Desktop semester pills */}
        <div className="hidden sm:flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 max-w-full">
          {(activePlan?.semesters || []).map((sem) => (
            <button
              key={sem.id}
              onClick={() => setMarksSemId(sem.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium shrink-0 transition ${
                marksSemId === sem.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {sem.name.replace('SEMESTER ', 'Sem ')}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition shrink-0"
          title="Print or save marks sheet as PDF"
        >
          <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Print Marks Sheet</span><span className="sm:hidden">Print</span>
        </button>
      </div>

      {/* Course Mark Cards */}
      <div className="space-y-4">
        {(marksSemester?.courses || []).map((course) => {
          const courseKey = course.code || course.id;
          const rows = marks[courseKey] || [];
          const weightedTotal = calcWeightedTotal(rows);
          const totalWeight = calcTotalWeight(rows);
          const weightMismatch = Math.abs(totalWeight - 100) > 0.01;
          const estGrade = rows.length > 0 ? estimateGrade(weightedTotal, gradeCutoffs) : null;
          const hasPred = isDraftSem && rows.some((m) => m.status === 'pred');
          const targetGrade = targetGrades[course.id] || defaultTargetGrade || 'A';
          const targetCutoff = gradeCutoffs[targetGrade] ?? 75;
          const needed = hasPred ? calcNeededPercent(rows, targetCutoff) : null;
          const gradeStyle =
            GRADE_STYLES[course.grade] || 'bg-white text-slate-800 border-slate-200';
          const isCollapsed = Boolean(collapsedCourses[course.id]);

          return (
            <div
              key={course.id}
              className="print-avoid-break border border-slate-200 rounded-lg bg-white overflow-hidden"
            >
              <div
                className={`px-2.5 sm:px-4 py-1.5 sm:py-2 bg-slate-50 flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap ${
                  isCollapsed ? 'print:border-b print:border-slate-200' : 'border-b border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleCourseCollapsed(course.id)}
                  aria-expanded={!isCollapsed}
                  className="flex-1 min-w-0 flex items-center gap-1.5 sm:gap-2 text-left"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ease-out print:hidden ${
                      isCollapsed ? 'rotate-0' : 'rotate-90'
                    }`}
                  />
                  <span className="hidden sm:inline font-mono text-[11px] text-slate-500 shrink-0">
                    {course.code || '—'}
                  </span>
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {course.title}
                  </span>
                  {rows.length > 0 && isCollapsed && (
                    <span className="hidden sm:inline text-[10px] text-slate-400 shrink-0 tabular-nums print:hidden">
                      · {rows.length} item{rows.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </button>
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {rows.length > 0 && isCollapsed && (
                    <span className="text-[10px] sm:text-[11px] font-semibold tabular-nums text-slate-700 px-1.5 py-0.5 rounded bg-white border border-slate-200 whitespace-nowrap print:hidden">
                      {weightedTotal.toFixed(1)}%
                    </span>
                  )}
                  {isCollapsed && (
                    <span
                      className={`inline-block min-w-[22px] sm:min-w-[24px] text-center text-[10px] font-bold border rounded px-1 sm:px-1.5 py-0.5 print:hidden ${gradeStyle}`}
                    >
                      {course.grade}
                    </span>
                  )}
                  {!isCollapsed && isDraftSem && (
                    <button
                      onClick={() => addMarkComponent(courseKey)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-medium hover:bg-slate-100 whitespace-nowrap shrink-0 print:hidden"
                    >
                      <Plus className="w-3 h-3" /> Add row
                    </button>
                  )}
                </div>
              </div>

              <div className="collapse-grid" data-open={!isCollapsed}>
                <div className="collapse-inner">
                  {rows.length > 0 ? (
                <>
                  {/* Mobile compact mark rows (< md) — tap row to edit */}
                  <div className="md:hidden print:hidden divide-y divide-slate-100">
                    {rows.map((m) => {
                      const isPred = m.status === 'pred';
                      const wScore =
                        m.total > 0
                          ? (Number(m.score) / Number(m.total)) * Number(m.weight)
                          : 0;
                      const rowKey = `${courseKey}:${m.id}`;
                      const isExpanded = expandedRowKey === rowKey;
                      return (
                        <div
                          key={m.id}
                          className={isPred ? 'bg-amber-50/45' : 'bg-white'}
                        >
                          {/* Single compact row */}
                          <div className="px-3 py-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setExpandedRowKey(isExpanded ? null : rowKey)}
                              aria-expanded={isExpanded}
                              className="flex-1 min-w-0 text-left flex items-center gap-1.5"
                            >
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium text-slate-900 truncate leading-tight">
                                  {m.name || 'Component'}
                                </div>
                                <div className="text-[10px] text-slate-500 leading-tight mt-0.5 truncate tabular-nums">
                                  <span>{m.score}/{m.total}</span>
                                  <span className="mx-1 text-slate-300">·</span>
                                  <span>{m.weight}% wt</span>
                                  {m.date ? (
                                    <>
                                      <span className="mx-1 text-slate-300">·</span>
                                      <span>{m.date}</span>
                                    </>
                                  ) : null}
                                </div>
                              </div>
                              <ChevronRight
                                className={`w-3.5 h-3.5 text-slate-300 shrink-0 transition-transform duration-150 ${
                                  isExpanded ? 'rotate-90 text-slate-500' : ''
                                }`}
                              />
                            </button>
                            <span className="text-xs font-semibold tabular-nums text-slate-900 w-10 text-right shrink-0">
                              {wScore.toFixed(1)}
                            </span>
                            {isDraftSem && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateMarkComponent(
                                    courseKey,
                                    m.id,
                                    'status',
                                    isPred ? 'given' : 'pred'
                                  )
                                }
                                className={`px-1.5 py-0.5 rounded text-[9px] font-semibold border shrink-0 transition ${
                                  isPred
                                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {isPred ? 'Predicted' : 'Given'}
                              </button>
                            )}
                          </div>

                          {/* Expanded inline editor */}
                          {isExpanded && (
                            <div className="px-3 pb-2.5 pt-1.5 bg-slate-50/80 border-t border-slate-100 space-y-2">
                              <div className="flex items-center gap-1.5">
                                <input
                                  value={m.name}
                                  placeholder="Component name"
                                  aria-label="Component name"
                                  onChange={(e) =>
                                    updateMarkComponent(courseKey, m.id, 'name', e.target.value)
                                  }
                                  className="flex-1 min-w-0 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setExpandedRowKey(null);
                                    removeMarkComponent(courseKey, m.id);
                                  }}
                                  aria-label={`Remove ${m.name}`}
                                  className="p-1.5 text-red-500 hover:bg-red-50 border border-slate-200 bg-white rounded shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                <label className="block">
                                  <span className="block text-[9px] text-slate-400 mb-0.5">Score</span>
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={m.score}
                                    onChange={(e) =>
                                      updateMarkComponent(courseKey, m.id, 'score', e.target.value)
                                    }
                                    className="w-full text-xs tabular-nums bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                </label>
                                <label className="block">
                                  <span className="block text-[9px] text-slate-400 mb-0.5">Total</span>
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={m.total}
                                    onChange={(e) =>
                                      updateMarkComponent(courseKey, m.id, 'total', e.target.value)
                                    }
                                    className="w-full text-xs tabular-nums bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                </label>
                                <label className="block">
                                  <span className="block text-[9px] text-slate-400 mb-0.5">Weight %</span>
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={m.weight}
                                    onChange={(e) =>
                                      updateMarkComponent(courseKey, m.id, 'weight', e.target.value)
                                    }
                                    className="w-full text-xs tabular-nums bg-white border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                  />
                                </label>
                              </div>
                              <label className="block">
                                <span className="block text-[9px] text-slate-400 mb-0.5">Date</span>
                                <input
                                  type="date"
                                  value={m.date || ''}
                                  onChange={(e) =>
                                    updateMarkComponent(courseKey, m.id, 'date', e.target.value)
                                  }
                                  className="text-[11px] bg-white border border-slate-200 rounded px-2 py-1 text-slate-600 focus:outline-none focus:ring-1 focus:ring-slate-400"
                                />
                              </label>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div className="px-3 py-2 bg-slate-50/80 border-t border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2.5 text-xs tabular-nums">
                        <span
                          className={`font-semibold text-[11px] ${
                            weightMismatch ? 'text-amber-700' : 'text-slate-600'
                          }`}
                        >
                          Wt {totalWeight.toFixed(0)}%
                        </span>
                        <span className="font-bold text-slate-900">
                          {weightedTotal.toFixed(2)}%
                        </span>
                        {estGrade && estGrade !== course.grade && (
                          <span className="text-[10px] font-medium text-slate-400">
                            Est: {estGrade}
                          </span>
                        )}
                      </div>
                      <select
                        value={course.grade}
                        onChange={(e) =>
                          updateCourseGrade(marksSemester.id, course.id, e.target.value)
                        }
                        aria-label={`Grade for ${course.title}`}
                        className={`text-xs font-bold border rounded px-2 py-0.5 cursor-pointer focus:outline-none ${gradeStyle}`}
                      >
                        {Object.keys(gradePoints).map((g) => (
                          <option key={g} value={g} className="bg-white text-slate-900">
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Tablet, Desktop & Print table (md+) */}
                  <div className="hidden md:block print:block overflow-x-auto">
                    <table className="w-full min-w-[600px] text-xs text-left">
                      <thead className="bg-white border-b border-slate-100 text-[11px] text-slate-500">
                        <tr>
                          <th className="px-3 py-1.5 font-medium">Component</th>
                          <th className="px-3 py-1.5 font-medium">Date</th>
                          <th className="px-3 py-1.5 font-medium text-right">Score</th>
                          <th className="px-3 py-1.5 font-medium text-right">Total</th>
                          <th className="px-3 py-1.5 font-medium text-right">Weight %</th>
                          <th className="px-3 py-1.5 font-medium text-right">Weighted</th>
                          {isDraftSem && (
                            <th className="px-2 py-1.5 font-medium text-center print:hidden">Status</th>
                          )}
                          <th className="w-16 px-2 py-1.5 text-center">
                            <span className="hidden print:inline">Grade</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {rows.map((m) => {
                          const isPred = m.status === 'pred';
                          const wScore =
                            m.total > 0
                              ? (Number(m.score) / Number(m.total)) * Number(m.weight)
                              : 0;
                          return (
                            <tr
                              key={m.id}
                              className={isPred ? 'bg-amber-50/50 print:bg-white' : 'bg-white'}
                            >
                              <td className="px-3 py-1">
                                <input
                                  value={m.name}
                                  onChange={(e) =>
                                    updateMarkComponent(
                                      courseKey,
                                      m.id,
                                      'name',
                                      e.target.value
                                    )
                                  }
                                  className="w-full bg-transparent text-xs focus:outline-none focus:bg-white rounded px-1 py-0.5"
                                />
                              </td>
                              <td className="px-3 py-1">
                                {(() => {
                                  const dateKey = `${courseKey}:${m.id}`;
                                  if (editingDateKey === dateKey || m.date) {
                                    return (
                                      <input
                                        type="date"
                                        autoFocus={editingDateKey === dateKey}
                                        value={m.date || ''}
                                        onBlur={() => setEditingDateKey(null)}
                                        onChange={(e) =>
                                          updateMarkComponent(
                                            courseKey,
                                            m.id,
                                            'date',
                                            e.target.value
                                          )
                                        }
                                        className="bg-transparent text-[11px] text-slate-600 focus:outline-none"
                                      />
                                    );
                                  }
                                  return (
                                    <button
                                      type="button"
                                      onClick={() => setEditingDateKey(dateKey)}
                                      title="Add date"
                                      className="text-[11px] text-slate-400 hover:text-slate-700 px-1 py-0.5 rounded hover:bg-slate-100"
                                    >
                                      —
                                    </button>
                                  );
                                })()}
                              </td>
                              <td className="px-3 py-1 text-right">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={m.score}
                                  onChange={(e) =>
                                    updateMarkComponent(
                                      courseKey,
                                      m.id,
                                      'score',
                                      e.target.value
                                    )
                                  }
                                  className="w-16 text-right tabular-nums bg-transparent border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded px-1 py-0.5"
                                />
                              </td>
                              <td className="px-3 py-1 text-right">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={m.total}
                                  onChange={(e) =>
                                    updateMarkComponent(
                                      courseKey,
                                      m.id,
                                      'total',
                                      e.target.value
                                    )
                                  }
                                  className="w-16 text-right tabular-nums bg-transparent border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded px-1 py-0.5"
                                />
                              </td>
                              <td className="px-3 py-1 text-right">
                                <input
                                  type="number"
                                  step="0.01"
                                  value={m.weight}
                                  onChange={(e) =>
                                    updateMarkComponent(
                                      courseKey,
                                      m.id,
                                      'weight',
                                      e.target.value
                                    )
                                  }
                                  className="w-14 text-right tabular-nums bg-transparent border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded px-1 py-0.5"
                                />
                              </td>
                              <td className="px-3 py-1 text-right tabular-nums font-medium text-slate-800">
                                {wScore.toFixed(2)}
                              </td>
                              {isDraftSem && (
                                <td className="px-2 py-1 text-center print:hidden">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateMarkComponent(
                                        courseKey,
                                        m.id,
                                        'status',
                                        isPred ? 'given' : 'pred'
                                      )
                                    }
                                    title="Toggle between Given (final) and Predicted (remaining)"
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium border transition ${
                                      isPred
                                        ? 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200'
                                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                    }`}
                                  >
                                    {isPred ? 'Predicted' : 'Given'}
                                  </button>
                                </td>
                              )}
                              <td className="px-2 py-1 text-right">
                                <button
                                  onClick={() => removeMarkComponent(courseKey, m.id)}
                                  aria-label={`Remove ${m.name}`}
                                  className="text-slate-300 hover:text-red-500 print:hidden"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-slate-50/80 border-t border-slate-200">
                        <tr>
                          <td colSpan={4} className="px-3 py-2 font-bold text-slate-800">
                            Total
                          </td>
                          <td
                            className={`px-3 py-2 text-right font-semibold tabular-nums ${
                              weightMismatch ? 'text-amber-700' : 'text-slate-600'
                            }`}
                            title={
                              weightMismatch
                                ? `Total weight is ${totalWeight.toFixed(1)}% (expected 100%)`
                                : 'Total weight equals 100%'
                            }
                          >
                            {totalWeight.toFixed(0)}%
                          </td>
                          <td className="px-3 py-2 text-right font-bold tabular-nums text-slate-900">
                            {weightedTotal.toFixed(2)}%
                          </td>
                          {isDraftSem && (
                            <td className="px-2 py-1.5 print:hidden text-center">
                              {estGrade && estGrade !== course.grade && (
                                <span
                                  title={`Estimated grade from cutoffs: ${estGrade} (your selected grade is kept)`}
                                  className="text-[10px] font-medium text-slate-400 whitespace-nowrap"
                                >
                                  Est: {estGrade}
                                </span>
                              )}
                            </td>
                          )}
                          <td className="px-2 py-1.5 text-right">
                            <select
                              value={course.grade}
                              onChange={(e) =>
                                updateCourseGrade(marksSemester.id, course.id, e.target.value)
                              }
                              aria-label={`Grade for ${course.title}`}
                              className={`text-xs font-bold border rounded px-2 py-0.5 cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-400 print:hidden ${gradeStyle}`}
                            >
                              {Object.keys(gradePoints).map((g) => (
                                <option key={g} value={g} className="bg-white text-slate-900">
                                  {g}
                                </option>
                              ))}
                            </select>
                            <span
                              className={`hidden print:inline-block min-w-[26px] text-center text-xs font-bold border rounded px-1.5 py-0.5 ${gradeStyle}`}
                            >
                              {course.grade}
                            </span>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Target grade "What do I need?" bar */}
                  {needed && needed.status !== 'no_pred' && (
                    <div className="px-4 py-2 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-[11px]">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Target className="w-3.5 h-3.5 text-slate-400" />
                        <span>Target grade</span>
                        <select
                          value={targetGrade}
                          onChange={(e) =>
                            setTargetGrades((prev) => ({
                              ...prev,
                              [course.id]: e.target.value
                            }))
                          }
                          className="font-semibold border border-slate-200 rounded px-1.5 py-0.5 bg-white text-slate-800"
                        >
                          {cutoffGradeKeys.map((g) => (
                            <option key={g} value={g}>
                              {g} ({gradeCutoffs[g]}%)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="tabular-nums font-medium">
                        {needed.status === 'secured' ? (
                          <span className="text-emerald-700">
                            Under absolute grading, you have already secured this grade ({needed.givenWeighted.toFixed(1)}% earned from given components).
                          </span>
                        ) : needed.status === 'impossible' ? (
                          <span className="text-rose-700">
                            Under absolute grading, you would need {needed.neededPct.toFixed(1)}% on the remaining{' '}
                            {needed.predWeight}% weightage (out of reach).
                          </span>
                        ) : (() => {
                          const roundedPct = Number(needed.neededPct.toFixed(1));
                          const displayPct = Number.isInteger(roundedPct)
                            ? String(roundedPct)
                            : roundedPct.toFixed(1);
                          return (
                            <span className="text-slate-800">
                              Under absolute grading, you need{' '}
                              <strong>{displayPct}%</strong> on the remaining{' '}
                              {needed.predWeight}% weightage{' '}
                              <span className="text-slate-500 font-normal">
                                (e.g., {formatScoreExample(roundedPct)} out of 50 marks).
                              </span>
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="px-4 py-2 bg-slate-50/80 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-800">Total</span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold tabular-nums text-slate-400">—</span>
                    <select
                      value={course.grade}
                      onChange={(e) =>
                        updateCourseGrade(marksSemester.id, course.id, e.target.value)
                      }
                      aria-label={`Grade for ${course.title}`}
                      className={`text-xs font-bold border rounded px-2 py-0.5 cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-400 print:hidden ${gradeStyle}`}
                    >
                      {Object.keys(gradePoints).map((g) => (
                        <option key={g} value={g} className="bg-white text-slate-900">
                          {g}
                        </option>
                      ))}
                    </select>
                    <span
                      className={`hidden print:inline-block min-w-[26px] text-center text-xs font-bold border rounded px-1.5 py-0.5 ${gradeStyle}`}
                    >
                      {course.grade}
                    </span>
                  </div>
                </div>
              )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
