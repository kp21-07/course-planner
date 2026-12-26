import React from 'react';

/**
 * SVG circular progress ring for degree category credit tracking.
 * Cleanly displays overflow credits (e.g., "+3 extra") instead of capping/erroring.
 */
export default function ProgressRing({ value, max, label, sublabel, size = 76, stroke = 6, onClick }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const dashOffset = circumference * (1 - pct);
  const overflow = value > max ? value - max : 0;

  const Wrapper = onClick ? 'button' : 'div';
  const wrapperProps = onClick
    ? {
        type: 'button',
        onClick,
        'aria-label': `View ${label} (${sublabel}) courses`
      }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className={`flex flex-col items-center p-2 sm:p-3 border border-slate-200 rounded-lg bg-white transition duration-150 ${
        onClick
          ? 'w-full text-center cursor-pointer hover:border-slate-400 hover:shadow-sm active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-slate-300'
          : 'hover:border-slate-300'
      }`}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={value >= max ? '#10b981' : '#0f172a'}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`${size <= 64 ? 'text-[10px]' : 'text-xs'} font-semibold tabular-nums text-slate-900`}>
            {value}/{max}
          </span>
        </div>
      </div>
      <div className={`${size <= 64 ? 'mt-1 text-[11px]' : 'mt-2 text-xs'} font-semibold text-slate-900 leading-tight`}>
        {label}
      </div>
      <div
        className={`${size <= 64 ? 'text-[9px] leading-tight' : 'text-[11px]'} text-slate-500 truncate max-w-full`}
        title={sublabel}
      >
        {sublabel}
      </div>
      {overflow > 0 && (
        <span className={`${size <= 64 ? 'mt-0.5 text-[9px] px-1 py-0' : 'mt-1 text-[10px] px-1.5 py-0.5'} font-medium rounded bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums`}>
          +{overflow}
        </span>
      )}
    </Wrapper>
  );
}