import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { CATEGORIES, GRADE_POINTS, GRADE_STYLES } from '../constants';
import { isNptelCourse } from '../utils/grades';
import ProgressRing from './ProgressRing';

function CategoryCoursesModal({ category, courses, earnedCredits, gradePoints, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const activeCourses = courses.filter((c) => c.semEnabled);
  const draftCourses = courses.filter((c) => !c.semEnabled);
  const draftCredits = draftCourses.reduce(
    (sum, c) => (c.grade === 'N' ? sum : sum + Number(c.credits || 0)),
    0
  );

  // Average GPA across active graded courses in this category
  let ptsSum = 0;
  let crSum = 0;
  activeCourses.forEach((c) => {
    if (isNptelCourse(c) || c.grade === 'Y' || c.grade === 'N') return;
    const gp = gradePoints[c.grade];
    if (gp !== undefined && gp !== null) {
      const cr = Number(c.credits || 0);
      ptsSum += gp * cr;
      crSum += cr;
    }
  });
  const catGpa = crSum > 0 ? ptsSum / crSum : null;

  const renderTable = (list, isDraft = false) => (
    <div className="overflow-x-auto border border-slate-200 rounded-lg">
      <table className="w-full text-xs text-left table-fixed">
        <colgroup>
          <col className="w-[78px]" />
          <col />
          <col className="w-[62px]" />
          <col className="w-[68px]" />
          <col className="w-[40px]" />
          <col className="w-[54px]" />
          <col className="w-[44px]" />
        </colgroup>
        <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500">
          <tr>
            <th className="px-2.5 py-1.5 font-medium">Code</th>
            <th className="px-2.5 py-1.5 font-medium">Course Title</th>
            <th className="px-2 py-1.5 font-medium">Sem</th>
            <th className="px-2 py-1.5 font-medium text-center">LTPC</th>
            <th className="px-2 py-1.5 font-medium text-right">Cr</th>
            <th className="px-2 py-1.5 font-medium text-center">Grade</th>
            <th className="px-2.5 py-1.5 font-medium text-right">Pts</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {list.map((c) => {
            const nptel = isNptelCourse(c);
            const gp = gradePoints[c.grade];
            const pts =
              nptel || c.grade === 'Y' || c.grade === 'N' || gp == null
                ? '—'
                : gp * Number(c.credits || 0);
            const gradeStyle =
              GRADE_STYLES[c.grade] || 'bg-slate-100 text-slate-700 border-slate-200';
            return (
              <tr key={`${c.semId}-${c.id}`} className={isDraft ? 'bg-slate-50/40' : 'bg-white'}>
                <td className="px-2.5 py-2 font-mono text-[11px] text-slate-500 break-words">
                  {c.code || '—'}
                </td>
                <td className="px-2.5 py-2 text-slate-900 font-medium break-words">
                  <span>{c.title}</span>
                  {nptel && (
                    <span className="ml-1.5 px-1 py-0 text-[9px] font-medium rounded bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
                      P/F
                    </span>
                  )}
                  {c.slot && c.slot !== '-' && (
                    <span className="ml-1.5 text-[10px] font-mono text-slate-400 whitespace-nowrap">
                      Slot {c.slot}
                    </span>
                  )}
                </td>
                <td className="px-2 py-2 text-[11px] text-slate-600 whitespace-nowrap">
                  {c.semLabel}
                </td>
                <td className="px-2 py-2 text-center font-mono text-[11px] text-slate-500 whitespace-nowrap">
                  {c.ltpc || '—'}
                </td>
                <td className="px-2 py-2 text-right tabular-nums font-medium text-slate-800">
                  {c.credits}
                </td>
                <td className="px-2 py-2 text-center">
                  <span
                    className={`inline-block min-w-[26px] px-1.5 py-0.5 text-[10px] font-bold rounded border ${gradeStyle}`}
                  >
                    {c.grade}
                  </span>
                </td>
                <td className="px-2.5 py-2 text-right tabular-nums text-slate-700">{pts}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return createPortal(
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-modal-in bg-white border border-slate-200 rounded-xl shadow-lg w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white font-mono text-[11px] font-semibold">
                {category.code}
              </span>
              <h3 className="text-sm font-bold text-slate-900">{category.name}</h3>
            </div>
            <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500 tabular-nums flex-wrap">
              <span>
                Completed:{' '}
                <strong className="text-slate-800">
                  {earnedCredits}/{category.target}
                </strong>{' '}
                cr
              </span>
              {draftCredits > 0 && (
                <span>
                  Planned (Draft): <strong className="text-slate-700">+{draftCredits}</strong> cr
                </span>
              )}
              {catGpa !== null && (
                <span>
                  Category GPA: <strong className="text-slate-800">{catGpa.toFixed(2)}</strong>
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close category details"
            className="p-1 text-slate-400 hover:text-slate-700 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 p-5 overflow-y-auto space-y-4">
          {courses.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
              No courses assigned to {category.code} yet.
            </div>
          ) : (
            <>
              {activeCourses.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Active Semesters ({activeCourses.length})
                  </div>
                  {renderTable(activeCourses, false)}
                </div>
              )}
              {draftCourses.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Draft / Planned Semesters ({draftCourses.length})
                  </div>
                  {renderTable(draftCourses, true)}
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Overview Dashboard:
 * - 2 large top KPI cards (CGPA & Credits Completed)
 * - Side-by-side Degree Category Progress rings (clickable for details popup) and SGPA Trend chart
 */
export default function OverviewTab({
  metrics,
  categories = CATEGORIES,
  activePlan,
  gradePoints = GRADE_POINTS
}) {
  const [selectedCat, setSelectedCat] = useState(null);
  const totalTargetCredits = categories.reduce((sum, c) => sum + Number(c.target || 0), 0);
  const maxPoints = 10;
  const minSgpa = metrics.trend.length
    ? Math.min(...metrics.trend.map((t) => t.sgpa))
    : 0;
  const yMin = metrics.trend.length ? Math.max(0, Math.floor(minSgpa - 0.5)) : 0;

  const selectedCourses = useMemo(() => {
    if (!selectedCat || !activePlan?.semesters) return [];
    const list = [];
    activePlan.semesters.forEach((sem) => {
      const semLabel = sem.name.replace('SEMESTER ', 'Sem ');
      (sem.courses || []).forEach((c) => {
        if (c.enabled === false) return;
        if (c.category !== selectedCat.code) return;
        list.push({
          ...c,
          semId: sem.id,
          semLabel,
          semEnabled: Boolean(sem.enabled)
        });
      });
    });
    return list;
  }, [selectedCat, activePlan]);

  return (
    <div className="space-y-6">
      {/* Top 2 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="px-6 py-5 border border-slate-200 rounded-xl bg-white flex items-center justify-between gap-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">CGPA</div>
          <div className="text-4xl font-bold tabular-nums text-slate-900">
            {metrics.cgpa.toFixed(2)}
          </div>
        </div>
        <div className="px-6 py-5 border border-slate-200 rounded-xl bg-white flex items-center justify-between gap-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Credits Completed
          </div>
          <div className="text-4xl font-bold tabular-nums text-slate-900">
            {metrics.totalEarnedCr}
            <span className="text-2xl font-medium text-slate-400">/{totalTargetCredits}</span>
          </div>
        </div>
      </div>

      {/* Category Progress & SGPA Trend Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <section className="p-5 border border-slate-200 rounded-xl bg-white flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Degree Category Progress
            </h2>
            <span className="text-[10px] text-slate-400">Click a category for courses</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
            {categories.map((cat) => (
              <ProgressRing
                key={cat.code}
                value={metrics.catCredits[cat.code] || 0}
                max={Number(cat.target || 0)}
                label={cat.code}
                sublabel={cat.name}
                size={88}
                stroke={7}
                onClick={() => setSelectedCat(cat)}
              />
            ))}
          </div>
        </section>

        <section className="p-5 border border-slate-200 rounded-xl bg-white flex flex-col">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
            SGPA Trend
          </h2>
          {metrics.trend.length === 0 ? (
            <div className="flex-1 min-h-[300px] flex items-center justify-center text-xs text-slate-400">
              Enable a semester with graded courses to see your SGPA trend.
            </div>
          ) : (
            <div className="flex-1 min-h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.trend} margin={{ top: 12, right: 20, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[yMin, maxPoints]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val) => [Number(val).toFixed(2), 'SGPA']}
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sgpa"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    dot={{ r: 4.5, fill: '#0f172a' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {selectedCat && (
        <CategoryCoursesModal
          category={selectedCat}
          courses={selectedCourses}
          earnedCredits={metrics.catCredits[selectedCat.code] || 0}
          gradePoints={gradePoints}
          onClose={() => setSelectedCat(null)}
        />
      )}
    </div>
  );
}
