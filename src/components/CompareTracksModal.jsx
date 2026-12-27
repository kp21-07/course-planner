import React, { useEffect, useMemo, useState } from 'react';
import { X, ArrowLeftRight } from 'lucide-react';
import { isNptelCourse, calcSGPA } from '../utils/grades';

function computePlanSummary(plan, categories, gradePoints) {
  let totalPts = 0;
  let totalGradedCr = 0;
  let totalEarnedCr = 0;
  let gradedSemCount = 0;
  const catCredits = {};
  categories.forEach((c) => {
    catCredits[c.code] = 0;
  });
  const courseMap = new Map();

  let activeSemCount = 0;
  let draftSemCount = 0;

  (plan?.semesters || []).forEach((sem) => {
    const isDraft = !sem.enabled;
    if (isDraft) draftSemCount += 1;
    else activeSemCount += 1;
    let semHasGraded = false;
    sem.courses.forEach((c) => {
      if (c.enabled === false) return;
      const cr = Number(c.credits || 0);
      const key = (c.code || c.title || c.id).trim().toUpperCase();
      courseMap.set(key, {
        key,
        code: c.code || '',
        title: c.title,
        category: c.category,
        credits: cr,
        grade: c.grade,
        semName: sem.name.replace('SEMESTER ', 'Sem '),
        isDraft
      });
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
    if (semHasGraded) gradedSemCount += 1;
  });

  const cgpa = totalGradedCr > 0 ? totalPts / totalGradedCr : 0;
  const totalSemCount = activeSemCount + draftSemCount;
  return {
    cgpa,
    totalEarnedCr,
    totalGradedCr,
    gradedSemCount,
    activeSemCount,
    draftSemCount,
    totalSemCount,
    catCredits,
    courseMap
  };
}

function formatDelta(val, decimals = 2) {
  if (Math.abs(val) < 0.0001) return '0';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(decimals)}`;
}

export default function CompareTracksModal({
  open,
  plans,
  activePlanId,
  categories,
  gradePoints,
  onClose
}) {
  if (!open) return null;
  return (
    <CompareTracksContent
      plans={plans}
      activePlanId={activePlanId}
      categories={categories}
      gradePoints={gradePoints}
      onClose={onClose}
    />
  );
}

function CompareTracksContent({ plans, activePlanId, categories, gradePoints, onClose }) {
  const planList = Object.values(plans);
  const [leftId, setLeftId] = useState(activePlanId || planList[0]?.id || '');
  const [rightId, setRightId] = useState(() => {
    const other = planList.find((p) => p.id !== (activePlanId || planList[0]?.id));
    return other?.id || planList[0]?.id || '';
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const leftPlan = plans[leftId] || planList[0];
  const rightPlan = plans[rightId] || planList[0];

  const comparison = useMemo(() => {
    const a = computePlanSummary(leftPlan, categories, gradePoints);
    const b = computePlanSummary(rightPlan, categories, gradePoints);

    const onlyInA = [];
    const onlyInB = [];
    const changed = [];

    for (const [key, course] of a.courseMap.entries()) {
      if (!b.courseMap.has(key)) {
        onlyInA.push(course);
      } else {
        const other = b.courseMap.get(key);
        if (
          course.grade !== other.grade ||
          course.category !== other.category ||
          course.credits !== other.credits
        ) {
          changed.push({ a: course, b: other });
        }
      }
    }
    for (const [key, course] of b.courseMap.entries()) {
      if (!a.courseMap.has(key)) {
        onlyInB.push(course);
      }
    }

    const showPmeh = Boolean(leftPlan?.honors || rightPlan?.honors);
    const visibleCategories = showPmeh
      ? categories
      : categories.filter((c) => c.code !== 'PMEH');
    const leftTarget = (leftPlan?.honors ? categories : categories.filter((c) => c.code !== 'PMEH')).reduce(
      (s, c) => s + Number(c.target || 0),
      0
    );
    const rightTarget = (rightPlan?.honors ? categories : categories.filter((c) => c.code !== 'PMEH')).reduce(
      (s, c) => s + Number(c.target || 0),
      0
    );
    return { a, b, onlyInA, onlyInB, changed, visibleCategories, leftTarget, rightTarget };
  }, [leftPlan, rightPlan, categories, gradePoints]);

  const cgpaDelta = comparison.b.cgpa - comparison.a.cgpa;
  const crDelta = comparison.b.totalEarnedCr - comparison.a.totalEarnedCr;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4 print:hidden"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-modal-in bg-white border border-slate-200 rounded-xl shadow-lg w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Compare Tracks</h3>
            <p className="text-[11px] text-slate-500">
              Side-by-side comparison of active and draft semesters in two tracks.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close compare tracks"
            className="p-1 text-slate-400 hover:text-slate-700 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 sm:space-y-5">
          {/* Track Pickers */}
          <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
            <select
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              aria-label="Left track"
              className="flex-1 min-w-0 text-xs font-semibold border border-slate-200 rounded-md px-3 py-2 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              {planList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setLeftId(rightId);
                setRightId(leftId);
              }}
              title="Swap tracks"
              aria-label="Swap tracks"
              className="p-2 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>
            <select
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              aria-label="Right track"
              className="flex-1 min-w-0 text-xs font-semibold border border-slate-200 rounded-md px-3 py-2 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400"
            >
              {planList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* KPI Table */}
          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full min-w-[360px] text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Metric</th>
                  <th className="px-3 py-2 text-right font-semibold text-slate-700 truncate max-w-[140px]">
                    {leftPlan?.name}
                  </th>
                  <th className="px-3 py-2 text-right font-semibold text-slate-700 truncate max-w-[140px]">
                    {rightPlan?.name}
                  </th>
                  <th className="px-3 py-2 text-right font-medium">Diff (B − A)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                <tr>
                  <td className="px-3 py-2 text-slate-600">Projected CGPA</td>
                  <td className="px-3 py-2 text-right font-bold text-slate-900">
                    {comparison.a.cgpa.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-slate-900">
                    {comparison.b.cgpa.toFixed(2)}
                  </td>
                  <td
                    className={`px-3 py-2 text-right font-semibold ${
                      cgpaDelta > 0.001
                        ? 'text-emerald-700'
                        : cgpaDelta < -0.001
                          ? 'text-rose-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {formatDelta(cgpaDelta, 2)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-600">Earned Credits</td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-800">
                    {comparison.a.totalEarnedCr}
                    <span className="text-slate-400 font-normal">/{comparison.leftTarget}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-800">
                    {comparison.b.totalEarnedCr}
                    <span className="text-slate-400 font-normal">/{comparison.rightTarget}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-slate-600">
                    {formatDelta(crDelta, 0)}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-600">Semesters</td>
                  <td className="px-3 py-2 text-right text-slate-800">
                    {comparison.a.totalSemCount}
                    {comparison.a.draftSemCount > 0 && (
                      <span className="text-slate-400 font-normal text-[10px] ml-1">
                        ({comparison.a.draftSemCount} draft)
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-800">
                    {comparison.b.totalSemCount}
                    {comparison.b.draftSemCount > 0 && (
                      <span className="text-slate-400 font-normal text-[10px] ml-1">
                        ({comparison.b.draftSemCount} draft)
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-500">
                    {formatDelta(comparison.b.totalSemCount - comparison.a.totalSemCount, 0)}
                  </td>
                </tr>
                {comparison.visibleCategories.map((cat) => {
                  const ca = comparison.a.catCredits[cat.code] || 0;
                  const cb = comparison.b.catCredits[cat.code] || 0;
                  const d = cb - ca;
                  return (
                    <tr key={cat.code} className={d !== 0 ? 'bg-amber-50/40' : ''}>
                      <td className="px-3 py-1.5 text-slate-600">
                        <span className="font-mono font-semibold text-slate-700 mr-1.5">
                          {cat.code}
                        </span>
                        <span className="text-[11px] text-slate-400">target {cat.target}</span>
                      </td>
                      <td className="px-3 py-1.5 text-right text-slate-800">{ca}</td>
                      <td className="px-3 py-1.5 text-right text-slate-800">{cb}</td>
                      <td
                        className={`px-3 py-1.5 text-right font-medium ${
                          d > 0 ? 'text-emerald-700' : d < 0 ? 'text-rose-700' : 'text-slate-300'
                        }`}
                      >
                        {d === 0 ? '—' : formatDelta(d, 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Course Differences */}
          {leftId === rightId ? (
            <div className="text-center text-xs text-slate-400 py-4 border border-dashed border-slate-200 rounded-lg">
              Select two different tracks to view course differences.
            </div>
          ) : comparison.onlyInA.length === 0 &&
            comparison.onlyInB.length === 0 &&
            comparison.changed.length === 0 ? (
            <div className="text-center text-xs text-emerald-700 py-4 bg-emerald-50/60 border border-emerald-200 rounded-lg">
              These tracks have identical courses, credits, categories, and grades.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-700">
                    Only in {leftPlan?.name} ({comparison.onlyInA.length})
                  </div>
                  <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                    {comparison.onlyInA.length === 0 ? (
                      <div className="px-3 py-3 text-[11px] text-slate-400">None</div>
                    ) : (
                      comparison.onlyInA.map((c) => (
                        <div key={c.key} className="px-2.5 py-1 text-xs flex justify-between items-center gap-2">
                          <div className="min-w-0 truncate flex items-center gap-1">
                            <span className="font-mono text-[10px] text-slate-400">
                              {c.code || '—'}
                            </span>
                            <span className="text-slate-800 truncate">{c.title}</span>
                            {c.isDraft && (
                              <span className="shrink-0 text-[9px] font-medium px-1 py-px rounded bg-slate-100 text-slate-500 border border-slate-200">
                                Draft
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-[10px] font-medium text-slate-500 tabular-nums">
                            {c.category} · {c.credits}cr · {c.grade}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-700">
                    Only in {rightPlan?.name} ({comparison.onlyInB.length})
                  </div>
                  <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                    {comparison.onlyInB.length === 0 ? (
                      <div className="px-3 py-3 text-[11px] text-slate-400">None</div>
                    ) : (
                      comparison.onlyInB.map((c) => (
                        <div key={c.key} className="px-2.5 py-1 text-xs flex justify-between items-center gap-2">
                          <div className="min-w-0 truncate flex items-center gap-1">
                            <span className="font-mono text-[10px] text-slate-400">
                              {c.code || '—'}
                            </span>
                            <span className="text-slate-800 truncate">{c.title}</span>
                            {c.isDraft && (
                              <span className="shrink-0 text-[9px] font-medium px-1 py-px rounded bg-slate-100 text-slate-500 border border-slate-200">
                                Draft
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 text-[10px] font-medium text-slate-500 tabular-nums">
                            {c.category} · {c.credits}cr · {c.grade}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {comparison.changed.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-700">
                    Changed Courses ({comparison.changed.length})
                  </div>
                  <div className="divide-y divide-slate-100">
                    {comparison.changed.map(({ a, b }) => (
                      <div
                        key={a.key}
                        className="px-2.5 py-1 text-xs flex items-center justify-between gap-2 flex-wrap"
                      >
                        <div className="min-w-0 truncate flex items-center gap-1">
                          <span className="font-mono text-[10px] text-slate-400">
                            {a.code || '—'}
                          </span>
                          <span className="font-medium text-slate-800 truncate">{a.title}</span>
                          {(a.isDraft || b.isDraft) && (
                            <span className="shrink-0 text-[9px] font-medium px-1 py-px rounded bg-slate-100 text-slate-500 border border-slate-200">
                              Draft
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] tabular-nums text-slate-600 shrink-0">
                          <span className="text-slate-500">
                            {a.category} · {a.credits}cr · {a.grade}
                          </span>
                          <span className="mx-1.5 text-slate-300">→</span>
                          <span className="font-semibold text-slate-900">
                            {b.category} · {b.credits}cr · {b.grade}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Per-Semester SGPA Comparison */}
          {leftId !== rightId && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-700">
                Semester SGPA Breakdown
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-100">
                {Array.from(
                  new Set([
                    ...(leftPlan?.semesters || []).map((s) => s.name),
                    ...(rightPlan?.semesters || []).map((s) => s.name)
                  ])
                ).map((semName) => {
                  const sa = leftPlan?.semesters?.find((s) => s.name === semName);
                  const sb = rightPlan?.semesters?.find((s) => s.name === semName);
                  const ga = sa ? calcSGPA(sa.courses, gradePoints) : null;
                  const gb = sb ? calcSGPA(sb.courses, gradePoints) : null;
                  const isAnyDraft = (sa && !sa.enabled) || (sb && !sb.enabled);
                  return (
                    <div key={semName} className="bg-white p-2.5 text-[11px]">
                      <div className="font-semibold text-slate-700 mb-1 flex items-center justify-between gap-1">
                        <span>{semName.replace('SEMESTER ', 'Sem ')}</span>
                        {isAnyDraft && (
                          <span className="text-[9px] font-medium px-1 py-px rounded bg-slate-100 text-slate-500 border border-slate-200">
                            Draft
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between tabular-nums">
                        <span className="text-slate-400">A:</span>
                        <span className={sa ? 'text-slate-900 font-medium' : 'text-slate-300'}>
                          {ga !== null ? ga.toFixed(2) : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between tabular-nums">
                        <span className="text-slate-400">B:</span>
                        <span className={sb ? 'text-slate-900 font-medium' : 'text-slate-300'}>
                          {gb !== null ? gb.toFixed(2) : '—'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
