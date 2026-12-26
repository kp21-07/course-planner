import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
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
    <>
      {/* Mobile compact course rows */}
      <div className="sm:hidden border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden">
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
            <div
              key={`${c.semId}-${c.id}`}
              className={`px-2.5 py-1.5 flex items-center gap-2 ${
                isDraft ? 'bg-slate-50/50' : 'bg-white'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="text-xs font-medium text-slate-900 truncate leading-tight">
                    {c.title}
                  </span>
                  {nptel && (
                    <span className="shrink-0 px-1 py-0 text-[8px] font-medium rounded bg-slate-100 text-slate-600 border border-slate-200 leading-tight">
                      P/F
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-500 leading-tight mt-0.5 truncate tabular-nums">
                  <span className="font-mono">{c.code || '—'}</span>
                  <span className="mx-1 text-slate-300">·</span>
                  <span>{c.semLabel}</span>
                  <span className="mx-1 text-slate-300">·</span>
                  <span>{c.credits} cr</span>
                  <span className="mx-1 text-slate-300">·</span>
                  <span>{pts} pts</span>
                </div>
              </div>
              <span
                className={`inline-block min-w-[24px] text-center px-1.5 py-0.5 text-[10px] font-bold rounded border shrink-0 ${gradeStyle}`}
              >
                {c.grade}
              </span>
            </div>
          );
        })}
      </div>

      {/* Tablet & Desktop compact table */}
      <div className="hidden sm:block overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full min-w-[540px] text-xs text-left table-fixed">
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
                  <td className="px-2.5 py-1.5 font-mono text-[11px] text-slate-500 break-words">
                    {c.code || '—'}
                  </td>
                  <td className="px-2.5 py-1.5 text-slate-900 font-medium break-words">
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
                  <td className="px-2 py-1.5 text-[11px] text-slate-600 whitespace-nowrap">
                    {c.semLabel}
                  </td>
                  <td className="px-2 py-1.5 text-center font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {c.ltpc || '—'}
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums font-medium text-slate-800">
                    {c.credits}
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    <span
                      className={`inline-block min-w-[26px] px-1.5 py-0.5 text-[10px] font-bold rounded border ${gradeStyle}`}
                    >
                      {c.grade}
                    </span>
                  </td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums text-slate-700">{pts}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );

  return createPortal(
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-modal-in bg-white border border-slate-200 rounded-xl shadow-lg w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden"
      >
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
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

        <div className="flex-1 min-h-0 p-4 sm:p-5 overflow-y-auto space-y-4">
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

function SgpaTrendModal({ trend, cgpa, yMin, maxPoints, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return createPortal(
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-modal-in bg-white border border-slate-200 rounded-xl shadow-lg w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden"
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">SGPA & CGPA Trend</h3>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Current CGPA: <strong className="text-slate-800">{cgpa.toFixed(2)}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trend chart"
            className="p-1 text-slate-400 hover:text-slate-700 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {trend.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-slate-400 text-center px-4">
              Enable a semester with graded courses to see your SGPA & CGPA trend.
            </div>
          ) : (
            <div className="h-[240px] sm:h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 12, right: 16, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[yMin, maxPoints]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val, name) => [
                      Number(val).toFixed(2),
                      name === 'sgpa' ? 'SGPA' : 'CGPA'
                    ]}
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11 }}
                    formatter={(val) => (val === 'sgpa' ? 'SGPA' : 'CGPA')}
                  />
                  <Line
                    type="monotone"
                    dataKey="sgpa"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0f172a' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cgpa"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 3.5, fill: '#059669' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 flex justify-end">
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
 * - Prominent CGPA card (tap/click for SGPA Trend modal) & Credits Completed card
 * - Compact Degree Category Progress rings so everything fits in one glance on mobile
 * - Inline SGPA Trend chart shown side-by-side on desktop (lg+)
 */
export default function OverviewTab({
  metrics,
  categories = CATEGORIES,
  activePlan,
  gradePoints = GRADE_POINTS
}) {
  const [selectedCat, setSelectedCat] = useState(null);
  const [showTrendModal, setShowTrendModal] = useState(false);
  const totalTargetCredits = categories.reduce((sum, c) => sum + Number(c.target || 0), 0);
  const maxPoints = 10;
  const minGpa = metrics.trend.length
    ? Math.min(...metrics.trend.flatMap((t) => [t.sgpa, t.cgpa ?? t.sgpa]))
    : 0;
  const yMin = metrics.trend.length ? Math.max(0, Math.floor(minGpa - 0.5)) : 0;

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
    <div className="space-y-3 sm:space-y-6">
      {/* Top 2 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={() => setShowTrendModal(true)}
          className="w-full text-left px-4 py-4 sm:px-6 sm:py-5 border border-slate-200 rounded-xl bg-white flex items-center justify-between gap-4 hover:border-slate-400 hover:shadow-sm active:scale-[0.99] transition focus:outline-none focus:ring-2 focus:ring-slate-300"
          aria-label="View SGPA trend"
        >
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              CGPA
            </div>
            <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
              <TrendingUp className="w-3 h-3" /> Tap for SGPA & CGPA trend
            </div>
          </div>
          <div className="text-5xl sm:text-5xl font-bold tabular-nums tracking-tight text-slate-900 leading-none">
            {metrics.cgpa.toFixed(2)}
          </div>
        </button>

        <div className="px-4 py-3 sm:px-6 sm:py-5 border border-slate-200 rounded-xl bg-white flex items-center justify-between gap-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Credits Completed
          </div>
          <div className="text-2xl sm:text-4xl font-bold tabular-nums text-slate-900 leading-none">
            {metrics.totalEarnedCr}
            <span className="text-lg sm:text-2xl font-medium text-slate-400">/{totalTargetCredits}</span>
          </div>
        </div>
      </div>

      {/* Category Progress (compact one-glance rings on mobile; side-by-side with SGPA Trend on lg+) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-stretch">
        <section className="p-3 sm:p-5 border border-slate-200 rounded-xl bg-white flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-4 flex-wrap">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Degree Category Progress
            </h2>
            <span className="text-[10px] text-slate-400">Tap a category</span>
          </div>
          {/* Mobile compact rings */}
          <div className="grid grid-cols-3 gap-2 sm:hidden">
            {categories.map((cat) => (
              <ProgressRing
                key={cat.code}
                value={metrics.catCredits[cat.code] || 0}
                max={Number(cat.target || 0)}
                label={cat.code}
                sublabel={cat.name}
                size={58}
                stroke={5.5}
                onClick={() => setSelectedCat(cat)}
              />
            ))}
          </div>
          {/* Tablet & Desktop rings */}
          <div className="hidden sm:grid sm:grid-cols-4 gap-3 flex-1">
            {categories.map((cat) => (
              <ProgressRing
                key={cat.code}
                value={metrics.catCredits[cat.code] || 0}
                max={Number(cat.target || 0)}
                label={cat.code}
                sublabel={cat.name}
                size={84}
                stroke={7}
                onClick={() => setSelectedCat(cat)}
              />
            ))}
          </div>
        </section>

        {/* Inline SGPA & CGPA Trend chart on desktop (lg+); on mobile/tablet click CGPA card */}
        <section className="hidden lg:flex p-5 border border-slate-200 rounded-xl bg-white flex-col">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
            SGPA & CGPA Trend
          </h2>
          {metrics.trend.length === 0 ? (
            <div className="flex-1 min-h-[300px] flex items-center justify-center text-xs text-slate-400 text-center px-4">
              Enable a semester with graded courses to see your SGPA & CGPA trend.
            </div>
          ) : (
            <div className="flex-1 min-h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.trend} margin={{ top: 12, right: 20, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[yMin, maxPoints]} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val, name) => [
                      Number(val).toFixed(2),
                      name === 'sgpa' ? 'SGPA' : 'CGPA'
                    ]}
                    contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11 }}
                    formatter={(val) => (val === 'sgpa' ? 'SGPA' : 'CGPA')}
                  />
                  <Line
                    type="monotone"
                    dataKey="sgpa"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0f172a' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="cgpa"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 3.5, fill: '#059669' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {showTrendModal && (
        <SgpaTrendModal
          trend={metrics.trend}
          cgpa={metrics.cgpa}
          yMin={yMin}
          maxPoints={maxPoints}
          onClose={() => setShowTrendModal(false)}
        />
      )}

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
