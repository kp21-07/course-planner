import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronRight,
  Maximize2,
  Printer,
  RotateCw,
  X
} from 'lucide-react';
import {
  MWF_TIMES,
  TTH_TIMES,
  MWF_ROWS,
  TTH_ROWS,
  SLOT_OVERLAPS,
  PRINT_CELL_PALETTE,
  getTimetablePalette,
  parseSlotTokens
} from '../data/slotSystem';

function ColorSwatchPicker({ value, autoIdx, palette, courseTitle, onChange }) {
  const paletteById = useMemo(
    () => new Map(palette.map((p, idx) => [p.id, idx])),
    [palette]
  );
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const pickerRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  const toggleOpen = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const popoverHeight = 92;
      const openUp = rect.bottom + popoverHeight > window.innerHeight - 12;
      setPos({
        top: openUp ? Math.max(8, rect.top - popoverHeight - 4) : rect.bottom + 6,
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 136))
      });
    }
    setOpen((prev) => !prev);
  };

  const activeIdx =
    value && paletteById.has(value) ? paletteById.get(value) : autoIdx;
  const activeSwatch =
    activeIdx !== undefined ? palette[activeIdx] : null;
  const dotClass = activeSwatch
    ? activeSwatch.dot
    : 'bg-slate-100 border-slate-300';

  return (
    <div ref={pickerRef} className="relative shrink-0 flex items-center">
      <button
        ref={btnRef}
        type="button"
        onClick={toggleOpen}
        title={activeSwatch ? `Color: ${activeSwatch.label} (click to change)` : 'Choose color'}
        aria-label={`Change color for ${courseTitle}`}
        aria-haspopup="true"
        aria-expanded={open}
        className={`w-4 h-4 rounded-sm border transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1 ${dotClass}`}
      />
      {open && (
        <div
          role="dialog"
          aria-label={`Pastel color palette for ${courseTitle}`}
          style={{ top: pos.top, left: pos.left }}
          className="animate-modal-in fixed z-50 p-2 rounded-lg border border-slate-200 bg-white shadow-lg w-[124px]"
        >
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 px-0.5">
            Pastel Palette
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {palette.map((swatch, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => {
                    onChange(swatch.id);
                    setOpen(false);
                  }}
                  title={swatch.label}
                  aria-label={swatch.label}
                  className={`w-6 h-6 rounded border flex items-center justify-center transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-slate-400 ${
                    swatch.dot
                  } ${selected ? 'ring-2 ring-slate-700 ring-offset-1' : ''}`}
                >
                  {selected && <Check className="w-3 h-3 text-slate-800" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function useTimetableMaps(courses, palette) {
  return useMemo(() => {
    const paletteById = new Map(palette.map((p, idx) => [p.id, idx]));
    const slotCourses = new Map();
    const colorIdxMap = new Map();
    const unslotted = [];
    let colorIdx = 0;

    (courses || []).forEach((c) => {
      if (c.enabled === false) return;
      if (c.color && paletteById.has(c.color)) {
        colorIdxMap.set(c.id, paletteById.get(c.color));
      }
      const tokens = parseSlotTokens(c.slot);
      if (tokens.length === 0) {
        unslotted.push(c);
        return;
      }
      if (!colorIdxMap.has(c.id)) {
        colorIdxMap.set(c.id, colorIdx % palette.length);
        colorIdx += 1;
      }
      tokens.forEach((t) => {
        if (!slotCourses.has(t)) slotCourses.set(t, []);
        slotCourses.get(t).push(c);
      });
    });

    const clashes = [];
    const seenPairs = new Set();

    const addClash = (a, b, reason) => {
      const pairKey = [a.id, b.id].sort().join('|');
      if (a.id === b.id || seenPairs.has(pairKey)) return;
      seenPairs.add(pairKey);
      clashes.push({ a, b, reason });
    };

    for (const [token, list] of slotCourses.entries()) {
      if (list.length > 1) {
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            addClash(list[i], list[j], `Same slot (${token})`);
          }
        }
      }
      const overlaps = SLOT_OVERLAPS[token] || [];
      overlaps.forEach((ov) => {
        const ovList = slotCourses.get(ov);
        if (!ovList) return;
        list.forEach((c1) => {
          ovList.forEach((c2) => addClash(c1, c2, `${token} overlaps ${ov}`));
        });
      });
    }

    return { slotCourses, colorIdxMap, unslotted, clashes };
  }, [courses, palette]);
}

function getCoursesForSlot(slotLabel, slotCourses) {
  if (!slotLabel || slotLabel === 'LUNCH') return [];
  if (slotLabel === 'CMN-A / CMN-B') {
    return [
      ...(slotCourses.get('CMN-A') || []),
      ...(slotCourses.get('CMN-B') || [])
    ];
  }
  return slotCourses.get(slotLabel.toUpperCase()) || [];
}

function CellBody({ courses, compact, slotLabel, isLab }) {
  if (courses.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className={`font-mono text-slate-300 select-none ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
          {slotLabel === 'CMN-A / CMN-B' ? 'CMN' : slotLabel}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center gap-1 px-1 py-1.5 relative">
      {!compact && (
        <span className="absolute top-1 left-1.5 font-mono text-[9px] text-slate-900/35 select-none">
          {slotLabel === 'CMN-A / CMN-B' ? 'CMN' : slotLabel}
        </span>
      )}
      {courses.map((c, idx) => (
        <div key={c.id} className={idx > 0 ? 'pt-1 border-t border-rose-400/50 w-full' : 'w-full'}>
          <div
            title={`${c.code ? c.code + ' — ' : ''}${c.title}${c.room ? ' (' + c.room + ')' : ''} · Slot ${c.slot}`}
            className={`font-bold leading-snug ${
              compact ? 'text-[9px]' : isLab ? 'text-xs' : 'text-[11px]'
            }`}
          >
            {compact ? c.code || c.title : c.title}
          </div>
          {c.room && c.room !== '-' && (
            <div className={`italic text-slate-800/85 leading-tight mt-0.5 truncate ${compact ? 'text-[7px]' : 'text-[10px]'}`}>
              ({c.room})
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function buildDayCells(row, slotCourses) {
  const cells = [];
  let lectureIdx = 0;

  for (const lab of row.labs) {
    const span = lab.colSpan || lab.span;
    if (!lab.slot || lab.slot === 'LUNCH') {
      for (let i = 0; i < span; i++) {
        const slot = row.lectures[lectureIdx++];
        cells.push({
          key: `${row.day}-lec-${slot}-${lectureIdx}`,
          slotLabel: slot,
          colSpan: 1,
          isLunch: slot === 'LUNCH',
          isLab: false,
          courses: getCoursesForSlot(slot, slotCourses)
        });
      }
    } else {
      const labCourses = getCoursesForSlot(lab.slot, slotCourses);
      const spannedLectureSlots = row.lectures.slice(lectureIdx, lectureIdx + span);
      const lectureCourses = spannedLectureSlots.flatMap((s) =>
        getCoursesForSlot(s, slotCourses)
      );

      if (labCourses.length > 0 && lectureCourses.length === 0) {
        cells.push({
          key: `${row.day}-lab-${lab.slot}`,
          slotLabel: lab.slot,
          colSpan: span,
          isLunch: false,
          isLab: true,
          courses: labCourses
        });
        lectureIdx += span;
      } else if (labCourses.length > 0 && lectureCourses.length > 0) {
        for (let i = 0; i < span; i++) {
          const slot = row.lectures[lectureIdx++];
          const combined = [...getCoursesForSlot(slot, slotCourses), ...labCourses];
          const deduped = Array.from(new Map(combined.map((c) => [c.id, c])).values());
          cells.push({
            key: `${row.day}-ov-${slot}-${lectureIdx}`,
            slotLabel: `${slot} / ${lab.slot}`,
            colSpan: 1,
            isLunch: false,
            isLab: true,
            courses: deduped
          });
        }
      } else {
        for (let i = 0; i < span; i++) {
          const slot = row.lectures[lectureIdx++];
          cells.push({
            key: `${row.day}-lec-${slot}-${lectureIdx}`,
            slotLabel: slot,
            colSpan: 1,
            isLunch: slot === 'LUNCH',
            isLab: false,
            courses: getCoursesForSlot(slot, slotCourses)
          });
        }
      }
    }
  }

  return cells;
}

function ScheduleBlock({ times, rows, slotCourses, colorIdxMap, palette, compact, fit = false }) {
  // Align Day, 08:00–08:50, LUNCH, and all 3 afternoon columns identically
  // across MWF (5 morning slots) and TTh (4 morning slots).
  const dayPct = compact ? 7 : 8;
  const lunchPct = compact ? 5 : 6;
  const lunchIdx = times.indexOf('LUNCH');
  const morningCount = lunchIdx;
  const afternoonCount = times.length - lunchIdx - 1;
  const remainingPct = 100 - dayPct - lunchPct;
  // Base unit derived from MWF's 8 lecture slots (1 first + 4 mid-morning + 3 afternoon).
  const unitPct = remainingPct / 8;
  const firstMorningPct = unitPct;
  const midMorningTotalPct = unitPct * 4;
  const midMorningColPct = midMorningTotalPct / (morningCount - 1);
  const afternoonColPct = (unitPct * 3) / afternoonCount;

  const getColWidth = (t, idx) => {
    if (t === 'LUNCH') return `${lunchPct}%`;
    if (idx === 0) return `${firstMorningPct.toFixed(4)}%`;
    if (idx < lunchIdx) return `${midMorningColPct.toFixed(4)}%`;
    return `${afternoonColPct.toFixed(4)}%`;
  };

  return (
    <div
      className={`${
        fit ? 'overflow-hidden h-full' : 'overflow-x-auto'
      } border border-slate-300 rounded-lg bg-white print:overflow-visible print:rounded-none`}
    >
      <table
        className={`w-full border-collapse table-fixed ${
          fit
            ? 'h-full text-[9px]'
            : compact
              ? 'min-w-[540px] text-[10px]'
              : 'min-w-[780px] text-xs print:min-w-0'
        }`}
      >
        {/* Shared proportional colgroup aligns timewise columns across MWF & TTh */}
        <colgroup>
          <col style={{ width: `${dayPct}%` }} />
          {times.map((t, idx) => (
            <col key={t} style={{ width: getColWidth(t, idx) }} />
          ))}
        </colgroup>
        <thead>
          <tr className="bg-slate-200/80 border-b border-slate-300">
            <th
              className={`border-r border-slate-300 font-bold text-slate-700 text-center ${
                fit ? 'px-1 py-0.5' : compact ? 'px-1 py-1.5' : 'px-2 py-2'
              }`}
            />
            {times.map((t) =>
              t === 'LUNCH' ? (
                <th
                  key={t}
                  className={`border-r border-slate-300 font-bold text-slate-800 text-center tabular-nums leading-tight ${
                    fit
                      ? 'px-0.5 py-0.5 text-[7px]'
                      : compact
                        ? 'px-0.5 py-1.5 text-[8px]'
                        : 'px-1 py-2 text-[10px]'
                  }`}
                >
                  {compact ? '13:00' : (
                    <>
                      13:00–
                      <br />
                      13:50
                    </>
                  )}
                </th>
              ) : (
                <th
                  key={t}
                  className={`border-r last:border-r-0 border-slate-300 font-bold text-slate-800 text-center tabular-nums leading-tight ${
                    fit
                      ? 'px-0.5 py-0.5 text-[8px]'
                      : compact
                        ? 'px-1 py-1.5 text-[9px]'
                        : 'px-1.5 py-2 text-[11px]'
                  }`}
                >
                  {compact ? t.split('–')[0] : t}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => {
            const cells = buildDayCells(row, slotCourses);
            return (
              <tr key={row.day} className="border-t border-slate-300">
                <td
                  className={`border-r border-slate-300 font-semibold text-slate-800 text-center align-middle bg-white ${
                    fit
                      ? 'px-0.5 py-0.5 text-[9px]'
                      : compact
                        ? 'px-1 py-1 h-14'
                        : 'px-2 py-2 h-24 print:h-20'
                  }`}
                >
                  {row.day}
                </td>
                {cells.map((cell) => {
                  if (cell.isLunch) {
                    if (rowIdx > 0) return null;
                    return (
                      <td
                        key={`lunch-${row.day}`}
                        rowSpan={rows.length}
                        className="border-r border-slate-300 bg-rose-400/90 text-slate-900 font-bold text-center align-middle select-none"
                      >
                        <span
                          className={`inline-block [writing-mode:vertical-rl] rotate-180 tracking-wide ${
                            compact ? 'text-[8px]' : 'text-xs'
                          }`}
                        >
                          {compact ? 'Lunch' : 'Lunch Break'}
                        </span>
                      </td>
                    );
                  }

                  const isClash = cell.courses.length > 1;
                  const cIdx = cell.courses.length === 1 ? (colorIdxMap.get(cell.courses[0].id) ?? 0) : null;
                  const bgClass = isClash
                    ? 'bg-rose-100 ring-2 ring-inset ring-rose-400 text-rose-950'
                    : cIdx !== null
                      ? `${palette[cIdx].cell} ${PRINT_CELL_PALETTE[cIdx]}`
                      : 'bg-white';

                  return (
                    <td
                      key={cell.key}
                      colSpan={cell.colSpan}
                      className={`border-r last:border-r-0 border-slate-300 align-middle p-0 transition-colors overflow-hidden ${
                        fit ? '' : compact ? 'h-14' : 'h-24 print:h-20'
                      } ${bgClass}`}
                    >
                      <CellBody
                        courses={cell.courses}
                        compact={compact}
                        slotLabel={cell.slotLabel}
                        isLab={cell.isLab}
                      />
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Compact weekly timetable preview for inside AddCourseView (Draft semester).
 */
export function TimetableMiniGrid({ courses, theme }) {
  const palette = useMemo(() => getTimetablePalette(theme), [theme]);
  const { slotCourses, colorIdxMap, clashes } = useTimetableMaps(courses, palette);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <Calendar className="w-3.5 h-3.5" /> Weekly Slot Grid
        </div>
        {clashes.length > 0 && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
            <AlertTriangle className="w-3 h-3" /> {clashes.length} clash{clashes.length > 1 ? 'es' : ''}
          </span>
        )}
      </div>

      <ScheduleBlock
        times={MWF_TIMES}
        rows={MWF_ROWS}
        slotCourses={slotCourses}
        colorIdxMap={colorIdxMap}
        palette={palette}
        compact
      />
      <ScheduleBlock
        times={TTH_TIMES}
        rows={TTH_ROWS}
        slotCourses={slotCourses}
        colorIdxMap={colorIdxMap}
        palette={palette}
        compact
      />
    </div>
  );
}

/**
 * Mobile Day-by-Day Agenda view for checking classes comfortably on phones.
 */
function MobileAgendaView({ slotCourses, colorIdxMap, palette }) {
  const days = useMemo(
    () => [
      { key: 'Mon', label: 'Mon', row: MWF_ROWS.find((r) => r.day === 'Mon'), times: MWF_TIMES },
      { key: 'Tue', label: 'Tue', row: TTH_ROWS.find((r) => r.day === 'Tue'), times: TTH_TIMES },
      { key: 'Wed', label: 'Wed', row: MWF_ROWS.find((r) => r.day === 'Wed'), times: MWF_TIMES },
      { key: 'Thu', label: 'Thu', row: TTH_ROWS.find((r) => r.day === 'Thu'), times: TTH_TIMES },
      { key: 'Fri', label: 'Fri', row: MWF_ROWS.find((r) => r.day === 'Fri'), times: MWF_TIMES }
    ].filter((d) => d.row),
    []
  );

  const [selectedDay, setSelectedDay] = useState(() => {
    const jsDay = new Date().getDay(); // 0=Sun .. 6=Sat
    const idx = jsDay >= 1 && jsDay <= 5 ? jsDay - 1 : 0;
    return days[idx]?.key || 'Mon';
  });

  const activeDay = days.find((d) => d.key === selectedDay) || days[0];

  const items = useMemo(() => {
    if (!activeDay) return [];
    const cells = buildDayCells(activeDay.row, slotCourses);
    const out = [];
    let colIdx = 0;
    cells.forEach((cell) => {
      const span = cell.colSpan || 1;
      const startSlotTime = activeDay.times[colIdx] || '';
      const endSlotTime = activeDay.times[colIdx + span - 1] || startSlotTime;
      colIdx += span;
      if (cell.isLunch || cell.courses.length === 0) return;

      const startTime = startSlotTime.split('–')[0] || '';
      const endTime = endSlotTime.split('–')[1] || endSlotTime.split('–')[0] || '';
      const timeRange = startTime && endTime && startTime !== endTime ? `${startTime}–${endTime}` : startSlotTime;

      out.push({
        key: cell.key,
        timeRange,
        slotLabel: cell.slotLabel === 'CMN-A / CMN-B' ? 'CMN' : cell.slotLabel,
        isLab: cell.isLab,
        courses: cell.courses
      });
    });
    return out;
  }, [activeDay, slotCourses]);

  return (
    <div className="space-y-3">
      {/* Day Selector Pills */}
      <div className="grid grid-cols-5 gap-1.5">
        {days.map((d) => {
          const active = d.key === activeDay?.key;
          const classCount = buildDayCells(d.row, slotCourses).filter(
            (c) => !c.isLunch && c.courses.length > 0
          ).length;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelectedDay(d.key)}
              className={`py-2 px-1 rounded-lg border text-center transition ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="text-xs font-semibold leading-tight">{d.label}</div>
              <div
                className={`text-[10px] tabular-nums mt-0.5 ${
                  active ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {classCount} cls
              </div>
            </button>
          );
        })}
      </div>

      {/* Chronological Class List */}
      {items.length === 0 ? (
        <div className="border border-dashed border-slate-200 rounded-lg bg-slate-50/50 py-8 px-4 text-center text-xs text-slate-400">
          No classes scheduled for {activeDay?.label}.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const isClash = item.courses.length > 1;
            const cIdx = !isClash ? (colorIdxMap.get(item.courses[0].id) ?? 0) : null;
            const cardBg = isClash
              ? 'bg-rose-50 border-rose-300 ring-1 ring-rose-200'
              : cIdx !== null
                ? `${palette[cIdx].cell} border-slate-300/70`
                : 'bg-white border-slate-200';
            return (
              <div
                key={item.key}
                className={`border rounded-lg px-3.5 py-3 flex items-start gap-3 ${cardBg}`}
              >
                <div className="w-[74px] shrink-0 text-right tabular-nums">
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">
                    {item.timeRange.split('–')[0]}
                  </div>
                  <div className="text-[10px] text-slate-700/75 leading-tight mt-0.5">
                    {item.timeRange.split('–')[1] ? `to ${item.timeRange.split('–')[1]}` : ''}
                  </div>
                  <span className="inline-block mt-1 px-1.5 py-0 rounded bg-white/70 border border-slate-900/10 font-mono text-[9px] font-semibold text-slate-700">
                    {item.slotLabel}
                  </span>
                </div>
                <div className="flex-1 min-w-0 space-y-1.5 border-l border-slate-900/10 pl-3">
                  {item.courses.map((c, idx) => (
                    <div
                      key={c.id}
                      className={idx > 0 ? 'pt-1.5 border-t border-rose-300/60' : ''}
                    >
                      <div className="text-xs font-bold text-slate-900 leading-snug">
                        {c.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 flex-wrap text-[11px] text-slate-800/80">
                        {c.code && <span className="font-mono text-[10px]">{c.code}</span>}
                        {c.room && c.room !== '-' && (
                          <span className="italic">{c.room}</span>
                        )}
                        {item.isLab && (
                          <span className="px-1 py-0 text-[9px] font-semibold uppercase rounded bg-white/60 border border-slate-900/10">
                            Lab
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {isClash && (
                    <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-700 pt-0.5">
                      <AlertTriangle className="w-3 h-3" /> Clash in this slot
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Floating full-week timetable modal for viewing the entire schedule in a single glance on mobile.
 * Supports a Rotate button that flips the sheet 90° into landscape even with OS rotation lock on.
 */
function FullTimetableModal({
  semester,
  courses,
  slotCourses,
  colorIdxMap,
  palette,
  onClose
}) {
  const [isPhysicalLandscape, setIsPhysicalLandscape] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : false
  );
  // Default to CSS-rotated landscape when phone is held in portrait (works even with rotation lock on)
  const [forceLandscape, setForceLandscape] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= window.innerHeight : true
  );

  useEffect(() => {
    const onResize = () => {
      const landscape = window.innerWidth > window.innerHeight;
      setIsPhysicalLandscape(landscape);
      if (landscape) setForceLandscape(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const rotated = !isPhysicalLandscape && forceLandscape;
  const enabledCourses = courses.filter((c) => c.enabled !== false);

  return createPortal(
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-slate-900/90 flex items-center justify-center print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`${semester?.name || 'Weekly'} full timetable`}
    >
      <div
        className={`bg-white flex flex-col overflow-hidden ${
          rotated
            ? 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 w-[100dvh] h-[100dvw] p-2.5'
            : 'w-full h-full p-2.5'
        }`}
      >
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200 shrink-0">
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900 truncate leading-tight">
              {semester?.name} Timetable
            </div>
            <div className="text-[10px] text-slate-500 truncate leading-tight">
              {enabledCourses.length} course{enabledCourses.length !== 1 ? 's' : ''} · Single-glance view
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {!isPhysicalLandscape && (
              <button
                type="button"
                onClick={() => setForceLandscape((v) => !v)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                aria-label={rotated ? 'Switch to portrait view' : 'Rotate to landscape view'}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{rotated ? 'Portrait' : 'Landscape'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Close full timetable"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col gap-1.5 py-1.5 overflow-hidden">
          <div className="flex-[3] min-h-0">
            <ScheduleBlock
              times={MWF_TIMES}
              rows={MWF_ROWS}
              slotCourses={slotCourses}
              colorIdxMap={colorIdxMap}
              palette={palette}
              compact
              fit
            />
          </div>
          <div className="flex-[2] min-h-0">
            <ScheduleBlock
              times={TTH_TIMES}
              rows={TTH_ROWS}
              slotCourses={slotCourses}
              colorIdxMap={colorIdxMap}
              palette={palette}
              compact
              fit
            />
          </div>
        </div>

        {/* Compact color legend */}
        {enabledCourses.length > 0 && (
          <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 pt-1 border-t border-slate-100 shrink-0 max-h-10 overflow-y-auto">
            {enabledCourses.map((c) => {
              const idx = colorIdxMap.get(c.id);
              const dot = idx !== undefined ? palette[idx].dot : 'bg-slate-100 border-slate-300';
              return (
                <div key={c.id} className="inline-flex items-center gap-1 text-[9px] text-slate-700 leading-tight">
                  <span className={`w-2 h-2 rounded-xs border shrink-0 ${dot}`} />
                  <span className="font-mono font-semibold">{c.code || '—'}</span>
                  <span className="truncate max-w-[120px]">{c.title}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

/**
 * Full 4th tab: Weekly Timetable View matching the IIT Palakkad spreadsheet layout,
 * with aligned timewise columns, printable view, semester switcher, clash list,
 * mobile Day Agenda view, and inline Slot + Room editor.
 */
export default function TimetableTab({
  activePlan,
  userBranch,
  theme,
  timetableSemId,
  setTimetableSemId,
  updateCourseField
}) {
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'agenda' : 'grid'
  ); // agenda | grid
  const [expandedSlotCourseId, setExpandedSlotCourseId] = useState(null);
  const [showFullModal, setShowFullModal] = useState(false);
  const palette = useMemo(() => getTimetablePalette(theme), [theme]);
  const semester =
    (activePlan?.semesters || []).find((s) => s.id === timetableSemId) ||
    activePlan?.semesters?.[0];
  const courses = semester?.courses || [];
  const { slotCourses, colorIdxMap, unslotted, clashes } = useTimetableMaps(courses, palette);

  const enabledCourses = courses.filter((c) => c.enabled !== false);
  const totalCredits = enabledCourses.reduce((sum, c) => sum + Number(c.credits || 0), 0);
  const slotSystemLabel =
    semester?.term === 'Even' ? 'Jan–May 2027' : `${semester?.term || 'Odd'} Sem`;

  return (
    <div className="space-y-4 sm:space-y-5 print:space-y-3 print-timetable">
      {/* Print-only Title Header */}
      <div className="hidden print:flex items-end justify-between border-b-2 border-slate-900 pb-2 mb-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            {semester?.name} Timetable
          </h1>
          <div className="text-[11px] text-slate-600">
            {userBranch ? `${userBranch} · ` : ''}
            {activePlan?.name ? `${activePlan.name} · ` : ''}
            {slotSystemLabel}
          </div>
        </div>
        <div className="text-right text-[11px] text-slate-600 tabular-nums">
          {enabledCourses.length} course{enabledCourses.length !== 1 ? 's' : ''} · {totalCredits} credits
        </div>
      </div>

      {/* Semester Switcher & Print Button (hidden when printing) */}
      <div className="flex items-center justify-between gap-2 flex-wrap print:hidden">
        {/* Mobile semester dropdown */}
        <select
          value={semester?.id || ''}
          onChange={(e) => setTimetableSemId(e.target.value)}
          aria-label="Select semester"
          className="sm:hidden flex-1 min-w-0 order-1 text-xs font-medium border border-slate-200 rounded-md px-2.5 py-2 bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
        >
          {(activePlan?.semesters || []).map((sem) => (
            <option key={sem.id} value={sem.id}>
              {sem.name.replace('SEMESTER ', 'Semester ')}
            </option>
          ))}
        </select>

        {/* Tablet & Desktop semester pills */}
        <div className="hidden sm:flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5 max-w-full sm:order-1">
          {(activePlan?.semesters || []).map((sem) => (
            <button
              key={sem.id}
              onClick={() => setTimetableSemId(sem.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium shrink-0 transition ${
                semester?.id === sem.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {sem.name.replace('SEMESTER ', 'Sem ')}
            </button>
          ))}
        </div>

        {/* View Controls (own row below dropdown on mobile; inline before Print on sm+) */}
        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 order-3 sm:order-2 sm:ml-auto">
          <div className="hidden sm:block text-[11px] text-slate-500">
            {userBranch ? `${userBranch} Timetable` : 'Timetable'} · {slotSystemLabel}
          </div>
          {/* Agenda vs Grid toggle (all screen sizes; hidden when printing) */}
          <div className="inline-flex rounded-md border border-slate-200 p-0.5 bg-slate-50">
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition ${
                viewMode === 'agenda'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Agenda
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded transition ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Grid
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowFullModal(true)}
            className="md:hidden inline-flex items-center gap-1 px-2 py-1.5 rounded-md border border-slate-200 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-50 transition"
            title="View whole timetable at a glance"
            aria-label="Open full-week timetable view"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Full</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="order-2 sm:order-3 inline-flex items-center gap-1.5 px-2.5 py-2 sm:py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition shrink-0"
          title="Print or save timetable as PDF"
        >
          <Printer className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Print Timetable</span>
          <span className="sm:hidden">Print</span>
        </button>
      </div>

      {/* Clash Warnings (hidden when printing) */}
      {clashes.length > 0 && (
        <div className="border border-rose-200 bg-rose-50/70 rounded-lg p-3 space-y-1 print:hidden">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
            <AlertTriangle className="w-3.5 h-3.5" />
            {clashes.length} Timetable Clash{clashes.length > 1 ? 'es' : ''} Detected
          </div>
          {clashes.map((cl, i) => (
            <div key={i} className="text-[11px] text-rose-700 pl-5">
              <strong>{cl.a.code || cl.a.title}</strong> and{' '}
              <strong>{cl.b.code || cl.b.title}</strong> — {cl.reason}
            </div>
          ))}
        </div>
      )}

      {/* Day-by-Day Agenda (all screen sizes when Agenda selected, never printed) */}
      {viewMode === 'agenda' && (
        <div className="max-w-3xl mx-auto w-full print:hidden">
          <MobileAgendaView
            slotCourses={slotCourses}
            colorIdxMap={colorIdxMap}
            palette={palette}
          />
        </div>
      )}

      {/* Full Timetable Card (when Grid selected, and always on print) */}
      <div className={`${viewMode === 'agenda' ? 'hidden print:block' : 'block'} space-y-3`}>
        <ScheduleBlock
          times={MWF_TIMES}
          rows={MWF_ROWS}
          slotCourses={slotCourses}
          colorIdxMap={colorIdxMap}
          palette={palette}
          compact={false}
        />
        <ScheduleBlock
          times={TTH_TIMES}
          rows={TTH_ROWS}
          slotCourses={slotCourses}
          colorIdxMap={colorIdxMap}
          palette={palette}
          compact={false}
        />
      </div>

      {/* Print-only Course Legend */}
      {enabledCourses.length > 0 && (
        <div className="hidden print:block print-avoid-break pt-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Course Legend
          </div>
          <table className="w-full border-collapse border border-slate-300 text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="border border-slate-300 px-2 py-1 text-center w-8" />
                <th className="border border-slate-300 px-2 py-1 text-left w-20">Code</th>
                <th className="border border-slate-300 px-2 py-1 text-left">Course Title</th>
                <th className="border border-slate-300 px-2 py-1 text-center w-24">Slot</th>
                <th className="border border-slate-300 px-2 py-1 text-center w-28">Room</th>
                <th className="border border-slate-300 px-2 py-1 text-right w-12">Cr</th>
              </tr>
            </thead>
            <tbody>
              {enabledCourses.map((c) => {
                const idx = colorIdxMap.get(c.id);
                const swatchClass =
                  idx !== undefined
                    ? `${palette[idx].cell} ${PRINT_CELL_PALETTE[idx]} border-slate-400`
                    : 'bg-white border-slate-300';
                return (
                  <tr key={c.id}>
                    <td className="border border-slate-300 px-1.5 py-1 text-center">
                      <span className={`inline-block w-3.5 h-3.5 rounded-sm border align-middle ${swatchClass}`} />
                    </td>
                    <td className="border border-slate-300 px-2 py-1 font-mono font-medium">
                      {c.code || '—'}
                    </td>
                    <td className="border border-slate-300 px-2 py-1 font-medium text-slate-900">
                      {c.title}
                    </td>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono">
                      {c.slot || '—'}
                    </td>
                    <td className="border border-slate-300 px-2 py-1 text-center">
                      {c.room && c.room !== '-' ? c.room : '—'}
                    </td>
                    <td className="border border-slate-300 px-2 py-1 text-right tabular-nums">
                      {c.credits ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Inline Slot & Room Editor (hidden when printing) */}
      <div className="border border-slate-200 rounded-lg bg-white overflow-hidden print:hidden">
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-900">
            {semester?.name} Slot & Room Assignments
          </span>
          <span className="text-[11px] text-slate-500">
            Combined slots like <span className="font-mono">A+R2</span> or{' '}
            <span className="font-mono">PA5</span> supported
            {unslotted.length > 0 ? ` · ${unslotted.length} unassigned` : ''}
          </span>
        </div>
        {/* Mobile compact Slot & Room rows (< md) — tap row to edit */}
        <div className="md:hidden divide-y divide-slate-100">
          {courses.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-400">
              No courses in this semester yet.
            </div>
          ) : (
            courses.map((c) => {
              const idx = colorIdxMap.get(c.id);
              const isExpanded = expandedSlotCourseId === c.id;
              return (
                <div
                  key={c.id}
                  className={c.enabled === false ? 'opacity-50' : ''}
                >
                  <div className="px-3 py-2 flex items-center gap-2 min-w-0">
                    <ColorSwatchPicker
                      value={c.color}
                      autoIdx={idx}
                      palette={palette}
                      courseTitle={c.title}
                      onChange={(colorId) =>
                        updateCourseField(semester.id, c.id, 'color', colorId)
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSlotCourseId(isExpanded ? null : c.id)
                      }
                      aria-expanded={isExpanded}
                      className="flex-1 min-w-0 text-left flex items-center gap-1.5"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-slate-900 truncate leading-tight">
                          {c.title}
                        </div>
                        <div className="text-[10px] text-slate-500 leading-tight mt-0.5 truncate">
                          <span className="font-mono">{c.code || '—'}</span>
                          <span className="mx-1 text-slate-300">·</span>
                          <span className="font-mono">{c.slot || 'No slot'}</span>
                          {c.room && c.room !== '-' && (
                            <>
                              <span className="mx-1 text-slate-300">·</span>
                              <span className="italic">{c.room}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-3.5 h-3.5 text-slate-300 shrink-0 transition-transform duration-150 ${
                          isExpanded ? 'rotate-90 text-slate-500' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="px-3 pb-2.5 pt-1.5 bg-slate-50/70 border-t border-slate-100 grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="block text-[9px] text-slate-400 mb-0.5">Slot</span>
                        <input
                          value={c.slot || ''}
                          placeholder="e.g. A, B+R2"
                          onChange={(e) =>
                            updateCourseField(
                              semester.id,
                              c.id,
                              'slot',
                              e.target.value.toUpperCase()
                            )
                          }
                          className="w-full text-xs font-mono border border-slate-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-[9px] text-slate-400 mb-0.5">Room</span>
                        <input
                          value={c.room || ''}
                          placeholder="e.g. A01 - 102"
                          onChange={(e) =>
                            updateCourseField(semester.id, c.id, 'room', e.target.value)
                          }
                          className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </label>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Tablet & Desktop Slot & Room Table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[520px] text-xs">
            <thead className="bg-white border-b border-slate-100 text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Course</th>
                <th className="px-3 py-2 text-center font-medium w-36">Slot</th>
                <th className="px-3 py-2 text-center font-medium w-36">Room Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-xs text-slate-400">
                    No courses in this semester yet.
                  </td>
                </tr>
              ) : (
                courses.map((c) => {
                  const idx = colorIdxMap.get(c.id);
                  return (
                    <tr
                      key={c.id}
                      className={c.enabled === false ? 'opacity-50' : 'hover:bg-slate-50/50'}
                    >
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <ColorSwatchPicker
                            value={c.color}
                            autoIdx={idx}
                            palette={palette}
                            courseTitle={c.title}
                            onChange={(colorId) =>
                              updateCourseField(semester.id, c.id, 'color', colorId)
                            }
                          />
                          <span className="font-mono text-[11px] text-slate-500 shrink-0">
                            {c.code || '—'}
                          </span>
                          <span className="font-medium text-slate-900 truncate">{c.title}</span>
                        </div>
                      </td>
                      <td className="px-3 py-1.5 text-center">
                        <input
                          value={c.slot || ''}
                          placeholder="e.g. A, B+R2, PA5"
                          onChange={(e) =>
                            updateCourseField(
                              semester.id,
                              c.id,
                              'slot',
                              e.target.value.toUpperCase()
                            )
                          }
                          className="w-full text-xs font-mono text-center border border-slate-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </td>
                      <td className="px-3 py-1.5 text-center">
                        <input
                          value={c.room || ''}
                          placeholder="e.g. A01 - 102"
                          onChange={(e) =>
                            updateCourseField(semester.id, c.id, 'room', e.target.value)
                          }
                          className="w-full text-xs text-center border border-slate-200 rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {showFullModal && (
        <FullTimetableModal
          semester={semester}
          courses={courses}
          slotCourses={slotCourses}
          colorIdxMap={colorIdxMap}
          palette={palette}
          onClose={() => setShowFullModal(false)}
        />
      )}
    </div>
  );
}
