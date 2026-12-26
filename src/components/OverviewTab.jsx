import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { CATEGORIES, GRADE_POINTS, GRADE_STYLES } from '../constants';
import { isNptelCourse, calcSGPA } from '../utils/grades';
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

  const gpaStats = useMemo(() => {
    let gradedPts = 0;
    let gradedCr = 0;
    (activePlan?.semesters || []).forEach((sem) => {
      if (!sem.enabled) return;
      (sem.courses || []).forEach((c) => {
        if (c.enabled === false) return;
        if (isNptelCourse(c) || c.grade === 'Y' || c.grade === 'N') return;
        const gp = gradePoints[c.grade];
        const cr = Number(c.credits || 0);
        if (gp !== undefined && gp !== null && cr > 0) {
          gradedPts += gp * cr;
          gradedCr += cr;
        }
      });
    });
    return { gradedPts, gradedCr };
  }, [activePlan, gradePoints]);

  const defaultRemainingCr = Math.max(0, totalTargetCredits - metrics.totalEarnedCr);
  const [targetCgpa, setTargetCgpa] = useState(() => {
    const base = metrics.cgpa > 0 ? metrics.cgpa + 0.25 : 8.5;
    return Math.min(10, Math.max(5, Math.round(base * 20) / 20));
  });
  const [customRemainingCr, setCustomRemainingCr] = useState(null);
  const remainingCr = customRemainingCr === null ? defaultRemainingCr : Math.max(0, customRemainingCr);

  const targetCalc = useMemo(() => {
    const { gradedPts, gradedCr } = gpaStats;
    const totalCr = gradedCr + remainingCr;
    const maxPossible = totalCr > 0 ? (gradedPts + remainingCr * maxPoints) / totalCr : metrics.cgpa;
    if (remainingCr <= 0) {
      return { status: 'done', required: 0, maxPossible };
    }
    const required = (targetCgpa * totalCr - gradedPts) / remainingCr;
    if (required <= 0) {
      return { status: 'achieved', required: 0, maxPossible };
    }
    if (required > maxPoints) {
      return { status: 'unreachable', required, maxPossible };
    }
    return { status: 'reachable', required, maxPossible };
  }, [gpaStats, remainingCr, targetCgpa, maxPoints, metrics.cgpa]);

  const semesterRows = useMemo(() => {
    return (activePlan?.semesters || []).map((sem) => {
      const enabledCourses = (sem.courses || []).filter((c) => c.enabled !== false);
      const credits = enabledCourses.reduce(
        (sum, c) => (c.grade === 'N' ? sum : sum + Number(c.credits || 0)),
        0
      );
      const sgpa = calcSGPA(sem.courses || [], gradePoints);
      const cumCgpa = metrics.cumCgpaBySemId?.[sem.id];
      const predCgpa = metrics.predCgpaBySemId?.[sem.id];
      return {
        id: sem.id,
        label: sem.name.replace('SEMESTER ', 'Sem '),
        shortLabel: sem.name.replace('SEMESTER ', 'S'),
        term: sem.term,
        enabled: Boolean(sem.enabled),
        courseCount: enabledCourses.length,
        credits,
        sgpa,
        cumCgpa,
        predCgpa
      };
    });
  }, [activePlan, gradePoints, metrics.cumCgpaBySemId, metrics.predCgpaBySemId]);

  const avgCredits = useMemo(() => {
    const nonZero = semesterRows.filter((r) => r.credits > 0);
    if (nonZero.length === 0) return 0;
    return nonZero.reduce((sum, r) => sum + r.credits, 0) / nonZero.length;
  }, [semesterRows]);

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
    <div className="space-y-3 sm:space-y-5">
      {/* Top 2 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={() => setShowTrendModal(true)}
          className="w-full text-left px-4 py-4 sm:px-6 sm:py-5 border border-slate-200 rounded-xl bg-white flex items-center justify-between gap-4 hover:border-slate-400 hover:shadow-sm active:scale-[0.99] transition focus:outline-none focus:ring-2 focus:ring-slate-300"
          aria-label="View SGPA and CGPA trend"
        >
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              CGPA
            </div>
            <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
              <TrendingUp className="w-3 h-3" /> Tap for SGPA & CGPA trend
            </div>
          </div>
          <div className="text-5xl font-bold tabular-nums tracking-tight text-slate-900 leading-none">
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

      {/* Category Progress & SGPA/CGPA Trend (5/7 split on desktop for a wider chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <section className="lg:col-span-5 p-3 sm:p-5 border border-slate-200 rounded-xl bg-white flex flex-col">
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
          <div className="hidden sm:grid sm:grid-cols-4 gap-2.5 flex-1">
            {categories.map((cat) => (
              <ProgressRing
                key={cat.code}
                value={metrics.catCredits[cat.code] || 0}
                max={Number(cat.target || 0)}
                label={cat.code}
                sublabel={cat.name}
                size={76}
                stroke={6.5}
                onClick={() => setSelectedCat(cat)}
              />
            ))}
          </div>
        </section>

        {/* Inline SGPA & CGPA Trend chart on desktop (lg+); on mobile/tablet click CGPA card */}
        <section className="hidden lg:flex lg:col-span-7 p-5 border border-slate-200 rounded-xl bg-white flex-col">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            SGPA & CGPA Trend
          </h2>
          {metrics.trend.length === 0 ? (
            <div className="flex-1 min-h-[260px] flex items-center justify-center text-xs text-slate-400 text-center px-4">
              Enable a semester with graded courses to see your SGPA & CGPA trend.
            </div>
          ) : (
            <div className="flex-1 min-h-[260px] w-full">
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

      {/* Desktop-only Insight Row: Credits per Sem + Target CGPA Slider + Semester Snapshot */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Credits per Semester Bar Chart */}
          <section className="p-5 border border-slate-200 rounded-xl bg-white flex flex-col flex-1">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Credits per Semester
              </h2>
              <div className="flex items-center gap-3 text-[10px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-slate-900" /> Final
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-xs bg-slate-300" /> Draft
                </span>
                {avgCredits > 0 && (
                  <span className="text-slate-400 tabular-nums">
                    Avg {avgCredits.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
            {semesterRows.every((r) => r.credits === 0) ? (
              <div className="flex-1 min-h-[140px] flex items-center justify-center text-xs text-slate-400">
                Add courses to semesters to view credit load.
              </div>
            ) : (
              <div className="flex-1 min-h-[150px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={semesterRows}
                    margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="shortLabel" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      formatter={(val, _name, item) => [
                        `${val} cr (${item?.payload?.courseCount ?? 0} courses)`,
                        item?.payload?.enabled ? 'Final' : 'Draft'
                      ]}
                      labelFormatter={(_label, payload) => payload?.[0]?.payload?.label || _label}
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }}
                    />
                    {avgCredits > 0 && (
                      <ReferenceLine
                        y={avgCredits}
                        stroke="#94a3b8"
                        strokeDasharray="4 4"
                      />
                    )}
                    <Bar dataKey="credits" radius={[4, 4, 0, 0]} maxBarSize={32}>
                      {semesterRows.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={entry.enabled ? '#0f172a' : '#cbd5e1'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Target CGPA Slider */}
          <section className="p-5 border border-slate-200 rounded-xl bg-white flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Target CGPA Calculator
              </h2>
              <span className="text-[11px] text-slate-400 tabular-nums">
                Current: <strong className="text-slate-700">{metrics.cgpa.toFixed(2)}</strong>
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="target-cgpa-slider"
                  className="text-xs text-slate-600"
                >
                  Target CGPA
                </label>
                <span className="text-lg font-bold tabular-nums text-slate-900 leading-none">
                  {targetCgpa.toFixed(2)}
                </span>
              </div>
              <input
                id="target-cgpa-slider"
                type="range"
                min="5"
                max="10"
                step="0.05"
                value={targetCgpa}
                onChange={(e) => setTargetCgpa(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
              />
              <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
                <span>5.00</span>
                <span>7.50</span>
                <span>10.00</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span>Over next</span>
                <input
                  type="number"
                  min="0"
                  max="200"
                  step="1"
                  value={remainingCr}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setCustomRemainingCr(Number.isNaN(val) ? 0 : Math.max(0, val));
                  }}
                  aria-label="Remaining graded credits"
                  className="w-14 text-center text-xs font-semibold tabular-nums border border-slate-200 rounded px-1.5 py-1 bg-slate-50 focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
                <span>cr</span>
                {customRemainingCr !== null && customRemainingCr !== defaultRemainingCr && (
                  <button
                    type="button"
                    onClick={() => setCustomRemainingCr(null)}
                    className="text-[10px] text-slate-400 hover:text-slate-700 underline"
                  >
                    reset
                  </button>
                )}
              </div>

              <div className="text-right">
                {targetCalc.status === 'done' ? (
                  <span className="text-[11px] font-medium text-slate-500">No credits left</span>
                ) : targetCalc.status === 'achieved' ? (
                  <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                    Already reached
                  </span>
                ) : targetCalc.status === 'unreachable' ? (
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold tabular-nums">
                      Need {targetCalc.required.toFixed(2)} SGPA
                    </span>
                    <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                      Max possible: {targetCalc.maxPossible.toFixed(2)}
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded bg-slate-900 text-white text-xs font-semibold tabular-nums">
                      Need {targetCalc.required.toFixed(2)} SGPA
                    </span>
                    <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                      Max possible: {targetCalc.maxPossible.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <section className="lg:col-span-7 border border-slate-200 rounded-xl bg-white overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Semester Snapshot
            </h2>
            <span className="text-[10px] text-slate-400">
              Draft CGPA is predicted using best grades per category
            </span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-2 font-semibold">Semester</th>
                  <th className="px-3 py-2 font-semibold">Term</th>
                  <th className="px-3 py-2 font-semibold text-right">Courses</th>
                  <th className="px-3 py-2 font-semibold text-right">Credits</th>
                  <th className="px-3 py-2 font-semibold text-right">SGPA</th>
                  <th className="px-3 py-2 font-semibold text-right">CGPA</th>
                  <th className="px-4 py-2 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {semesterRows.map((row) => (
                  <tr key={row.id} className={row.enabled ? 'bg-white' : 'bg-slate-50/40 text-slate-500'}>
                    <td className="px-4 py-2 font-semibold text-slate-900">{row.label}</td>
                    <td className="px-3 py-2 text-slate-500">{row.term}</td>
                    <td className="px-3 py-2 text-right">{row.courseCount}</td>
                    <td className="px-3 py-2 text-right">{row.credits}</td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-800">
                      {row.courseCount > 0 ? row.sgpa.toFixed(2) : '—'}
                    </td>
                    <td
                      className={`px-3 py-2 text-right ${
                        row.cumCgpa !== undefined
                          ? 'font-semibold text-emerald-700'
                          : row.predCgpa !== undefined
                            ? 'italic text-slate-500'
                            : 'text-slate-300'
                      }`}
                    >
                      {row.cumCgpa !== undefined
                        ? row.cumCgpa.toFixed(2)
                        : row.predCgpa !== undefined
                          ? row.predCgpa.toFixed(2)
                          : '—'}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <span
                        className={`inline-block px-1.5 py-0.5 text-[10px] font-medium rounded ${
                          row.enabled
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {row.enabled ? 'Final' : 'Draft'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
