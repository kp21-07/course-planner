import React, { useState } from 'react';
import { Plus, Trash2, Target, Printer } from 'lucide-react';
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
  updateCourseGrade,
  addMarkComponent,
  updateMarkComponent,
  removeMarkComponent
}) {
  const [targetGrades, setTargetGrades] = useState({});

  const marksSemester =
    (activePlan?.semesters || []).find((s) => s.id === marksSemId) ||
    activePlan?.semesters?.[0];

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
      <div className="flex items-center justify-between gap-3 flex-wrap print:hidden">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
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
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
          title="Print or save marks sheet as PDF"
        >
          <Printer className="w-3.5 h-3.5" /> Print Marks Sheet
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
          const hasPred = rows.some((m) => m.status === 'pred');
          const targetGrade = targetGrades[course.id] || 'A';
          const targetCutoff = gradeCutoffs[targetGrade] ?? 75;
          const needed = hasPred ? calcNeededPercent(rows, targetCutoff) : null;
          const gradeStyle =
            GRADE_STYLES[course.grade] || 'bg-white text-slate-800 border-slate-200';

          return (
            <div
              key={course.id}
              className="print-avoid-break border border-slate-200 rounded-lg bg-white overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-500">
                    {course.code || '—'}
                  </span>
                  <span className="text-xs font-bold text-slate-900">{course.title}</span>
                </div>
                <button
                  onClick={() => addMarkComponent(courseKey)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-medium hover:bg-slate-100 print:hidden"
                >
                  <Plus className="w-3 h-3" /> Add row
                </button>
              </div>

              {rows.length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-xs text-left">
                      <thead className="bg-white border-b border-slate-100 text-[11px] text-slate-500">
                        <tr>
                          <th className="px-3 py-1.5 font-medium">Component</th>
                          <th className="px-3 py-1.5 font-medium">Date</th>
                          <th className="px-3 py-1.5 font-medium text-right">Score</th>
                          <th className="px-3 py-1.5 font-medium text-right">Total</th>
                          <th className="px-3 py-1.5 font-medium text-right">Weight %</th>
                          <th className="px-3 py-1.5 font-medium text-right">Weighted</th>
                          <th className="px-2 py-1.5 font-medium text-center print:hidden">Status</th>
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
                                <input
                                  type="date"
                                  value={m.date || ''}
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
                                  {isPred ? 'Pred' : 'Given'}
                                </button>
                              </td>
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
                            Already secured ({needed.givenWeighted.toFixed(1)}% from given)
                          </span>
                        ) : needed.status === 'impossible' ? (
                          <span className="text-rose-700">
                            Needs {needed.neededPct.toFixed(1)}% on remaining {needed.predWeight}% (out of reach)
                          </span>
                        ) : (
                          <span className="text-slate-800">
                            Need <strong>{needed.neededPct.toFixed(1)}%</strong> average on remaining{' '}
                            {needed.predWeight}% weight
                          </span>
                        )}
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
          );
        })}
      </div>
    </div>
  );
}
