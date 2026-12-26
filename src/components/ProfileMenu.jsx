import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  RotateCcw,
  Settings,
  Upload,
  User
} from 'lucide-react';
import { BRANCHES } from '../constants';
import { THEMES } from '../theme';

export default function ProfileMenu({
  userBranch,
  setUserBranch,
  theme,
  setTheme,
  onOpenSettings,
  onExportJSON,
  onImportJSON,
  onRequestReset
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleImportChange = (e) => {
    onImportJSON(e);
    setOpen(false);
  };

  return (
    <div ref={menuRef} className="relative">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImportChange}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Profile menu"
        title="Profile & settings"
        className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition"
      >
        <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0">
          <User className="w-3.5 h-3.5" />
        </span>
        <span className="hidden sm:inline">{userBranch}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-modal-in absolute right-0 mt-2 w-60 max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white shadow-lg py-1.5 z-40"
        >
          {/* Branch & Theme Selectors */}
          <div className="px-3 py-2 border-b border-slate-100 space-y-2">
            <div>
              <label
                htmlFor="profile-branch-select"
                className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1"
              >
                Branch
              </label>
              <select
                id="profile-branch-select"
                value={userBranch}
                onChange={(e) => setUserBranch(e.target.value)}
                title="Branch for PME filtering"
                className="w-full text-xs font-medium border border-slate-200 rounded-md px-2 py-1.5 bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="profile-theme-select"
                className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1"
              >
                Color Theme
              </label>
              <select
                id="profile-theme-select"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                title="App color scheme"
                className="w-full text-xs font-medium border border-slate-200 rounded-md px-2 py-1.5 bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
              >
                {Object.entries(THEMES).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenSettings();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Settings className="w-3.5 h-3.5 text-slate-400" />
              Academic settings
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onExportJSON();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              Export JSON backup
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Upload className="w-3.5 h-3.5 text-slate-400" />
              Import JSON backup
            </button>
          </div>

          {/* Reset */}
          <div className="pt-1 border-t border-slate-100">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onRequestReset();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to sample data
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
