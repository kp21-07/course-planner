import React, { useState } from 'react';
import { calcSGPA, isNptelCourse } from '../utils/grades';

/**
 * Clean, monochrome print-only academic transcript rendered via window.print().
 * Hidden on screen; visible when printing or saving as PDF.
 */
export default function PrintableTranscript({
  activePlan,
  userBranch,
  metrics,
  categories,
  gradePoints
}) {
  const totalTarget = categories.reduce((sum, c) => sum + Number(c.target || 0), 0);
  const [printDate] = useState(() =>
    new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  );

  return (
    <div className="hidden print:block text-slate-900 bg-white">
      {/* Transcript Header */}
      <div className="border-b-2 border-slate-900 pb-3 mb-4 flex items-end justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Academic Course Plan</h1>
          <div className="text-xs text-slate-600 mt-0.5">
            Track: <strong>{activePlan?.name}</strong> · Branch: <strong>{userBranch}</strong>
          </div>
        </div>
        <div className="text-right text-xs">
          <div className="text-lg font-bold tabular-nums">CGPA {metrics.cgpa.toFixed(2)}</div>
          <div className="text-slate-600 tabular-nums">
            Credits: {metrics.totalEarnedCr} / {totalTarget} · Generated {printDate}
          </div>
        </div>
      </div>

      {/* Category Summary */}
      <div className="mb-5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Degree Category Summary
        </div>
        <table className="w-full text-[11px] border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100">
              {categories.map((cat) => (
                <th
                  key={cat.code}
                  className="border border-slate-300 px-2 py-1 text-center font-semibold"
                >
                  {cat.code}
                </th>
              ))}
              <th className="border border-slate-300 px-2 py-1 text-center font-bold">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr className="tabular-nums">
              {categories.map((cat) => (
                <td key={cat.code} className="border border-slate-300 px-2 py-1 text-center">
                  {metrics.catCredits[cat.code] || 0}/{cat.target}
                </td>
              ))}
              <td className="border border-slate-300 px-2 py-1 text-center font-bold">
                {metrics.totalEarnedCr}/{totalTarget}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Semester Tables */}
      <div className="space-y-4">
        {(activePlan?.semesters || []).map((sem) => {
          const activeCourses = sem.courses.filter((c) => c.enabled !== false);
          if (activeCourses.length === 0) return null;
          const sgpa = calcSGPA(sem.courses, gradePoints);
          const semCr = activeCourses.reduce((s, c) => s + Number(c.credits || 0), 0);

          return (
            <div key={sem.id} className="print-avoid-break">
              <div className="flex items-center justify-between bg-slate-100 border border-slate-300 border-b-0 px-2.5 py-1">
                <div className="text-xs font-bold">
                  {sem.name}
                  <span className="font-normal text-slate-600 ml-1.5">
                    ({sem.term} Sem{!sem.enabled ? ' · Draft' : ''})
                  </span>
                </div>
                <div className="text-xs font-bold tabular-nums">
                  SGPA {sgpa.toFixed(2)} · {semCr} cr
                </div>
              </div>
              <table className="w-full text-[11px] border-collapse border border-slate-300">
                <thead>
                  <tr className="text-slate-600">
                    <th className="border border-slate-300 px-2 py-1 text-left w-20">Code</th>
                    <th className="border border-slate-300 px-2 py-1 text-left">Course Title</th>
                    <th className="border border-slate-300 px-2 py-1 text-center w-14">Cat</th>
                    <th className="border border-slate-300 px-2 py-1 text-center w-16">LTPC</th>
                    <th className="border border-slate-300 px-2 py-1 text-right w-10">Cr</th>
                    <th className="border border-slate-300 px-2 py-1 text-center w-12">Grade</th>
                    <th className="border border-slate-300 px-2 py-1 text-right w-10">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {activeCourses.map((c) => {
                    const nptel = isNptelCourse(c);
                    const gp = gradePoints[c.grade];
                    const pts = nptel || c.grade === 'Y' || gp == null ? '—' : gp * Number(c.credits || 0);
                    return (
                      <tr key={c.id}>
                        <td className="border border-slate-300 px-2 py-1 font-mono">
                          {c.code || '—'}
                        </td>
                        <td className="border border-slate-300 px-2 py-1">
                          {c.title}
                          {nptel ? ' (P/F)' : ''}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center">
                          {c.category}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center font-mono">
                          {c.ltpc || '—'}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-right tabular-nums">
                          {c.credits}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center font-semibold">
                          {c.grade}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-right tabular-nums">
                          {pts}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}
