import React, { useEffect, useState } from 'react';
import { ChevronRight, RotateCcw, X } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../constants';

/**
 * Shared modal backdrop with Escape key and backdrop-click dismissal.
 */
function ModalBackdrop({ onClose, children, maxWidth = 'max-w-sm' }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`animate-modal-in bg-white border border-slate-200 rounded-xl shadow-lg w-full ${maxWidth} p-4 sm:p-5 space-y-4 max-h-[90dvh] overflow-y-auto`}
      >
        {children}
      </div>
    </div>
  );
}

export function NewTrackModal({
  open,
  newTrackName,
  setNewTrackName,
  cloneCurrent,
  setCloneCurrent,
  honors,
  setHonors,
  onClose,
  onCreate
}) {
  if (!open) return null;
  const handleSubmit = (e) => {
    e.preventDefault();
    if (newTrackName.trim()) onCreate();
  };
  return (
    <ModalBackdrop onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Create New Track</h3>
        <input
          autoFocus
          value={newTrackName}
          onChange={(e) => setNewTrackName(e.target.value)}
          placeholder="e.g., Math Minor Track"
          className="w-full text-xs border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-slate-400"
        />
        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={cloneCurrent}
            onChange={(e) => setCloneCurrent(e.target.checked)}
            className="accent-slate-900"
          />
          Clone courses from current track
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(honors)}
            onChange={(e) => setHonors?.(e.target.checked)}
            className="accent-indigo-600"
          />
          Honors track (include PMEH credits)
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!newTrackName.trim()}
            className="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 disabled:opacity-40"
          >
            Create
          </button>
        </div>
      </form>
    </ModalBackdrop>
  );
}

export function RenameTrackModal({
  open,
  renameTrackName,
  setRenameTrackName,
  renameTrackHonors,
  setRenameTrackHonors,
  onClose,
  onSave
}) {
  if (!open) return null;
  const handleSubmit = (e) => {
    e.preventDefault();
    if (renameTrackName.trim()) onSave();
  };
  return (
    <ModalBackdrop onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Edit Track</h3>
        <input
          autoFocus
          value={renameTrackName}
          onChange={(e) => setRenameTrackName(e.target.value)}
          placeholder="Track name"
          className="w-full text-xs border border-slate-200 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-slate-400"
        />
        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(renameTrackHonors)}
            onChange={(e) => setRenameTrackHonors?.(e.target.checked)}
            className="accent-indigo-600"
          />
          Honors track (include PMEH credits)
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!renameTrackName.trim()}
            className="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </form>
    </ModalBackdrop>
  );
}

export function SheetPickerModal({ sheetPicker, onClose, onSelectSheet }) {
  if (!sheetPicker) return null;
  return (
    <ModalBackdrop onClose={onClose}>
      <div>
        <h3 className="text-sm font-bold text-slate-900">Select Excel Tab</h3>
        <p className="text-xs text-slate-500 mt-1">
          No <strong>Electives</strong> tab was found in{' '}
          <span className="font-mono text-slate-700">{sheetPicker.fileName}</span>. Choose
          which tab to import for <strong>{sheetPicker.term} Sem PMEs</strong>:
        </p>
      </div>
      <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
        {sheetPicker.sheets.map((name) => (
          <button
            key={name}
            onClick={() => onSelectSheet(sheetPicker.wb, name, sheetPicker.term)}
            className="w-full text-left px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 flex items-center justify-between transition"
          >
            <span className="truncate">{name}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <button
          onClick={onClose}
          className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
        >
          Cancel
        </button>
      </div>
    </ModalBackdrop>
  );
}

export function ConfirmModal({ confirmState, onClose }) {
  if (!confirmState) return null;
  const { title, message, confirmLabel = 'Confirm', danger = true, onConfirm } = confirmState;
  return (
    <ModalBackdrop onClose={onClose}>
      <div>
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{message}</p>
      </div>
      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`px-3 py-1.5 text-xs font-medium rounded-md text-white transition ${
            danger ? 'bg-red-600 hover:bg-red-700' : 'bg-slate-900 hover:bg-slate-800'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </ModalBackdrop>
  );
}

export function SettingsModal({ open, settings, onClose, onSave }) {
  if (!open) return null;
  return (
    <SettingsModalContent settings={settings} onClose={onClose} onSave={onSave} />
  );
}

function SettingsModalContent({ settings, onClose, onSave }) {
  const [draft, setDraft] = useState(() => ({
    gradePoints: { ...settings.gradePoints },
    gradeCutoffs: { ...settings.gradeCutoffs },
    defaultTargetGrade: settings.defaultTargetGrade || DEFAULT_SETTINGS.defaultTargetGrade,
    categories: settings.categories.map((c) => ({ ...c }))
  }));

  const gradeKeys = ['S', 'A', 'B', 'C', 'D', 'E', 'N'];
  const targetGradeKeys = ['S', 'A', 'B', 'C', 'D', 'E'];

  const handleCategoryChange = (index, field, value) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((c, i) =>
        i === index ? { ...c, [field]: field === 'target' ? Math.max(0, Number(value || 0)) : value } : c
      )
    }));
  };

  const handleResetDefaults = () => {
    setDraft({
      gradePoints: { ...DEFAULT_SETTINGS.gradePoints },
      gradeCutoffs: { ...DEFAULT_SETTINGS.gradeCutoffs },
      defaultTargetGrade: DEFAULT_SETTINGS.defaultTargetGrade,
      categories: DEFAULT_SETTINGS.categories.map((c) => ({ ...c }))
    });
  };

  return (
    <ModalBackdrop onClose={onClose} maxWidth="max-w-lg">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Academic Settings</h3>
          <p className="text-[11px] text-slate-500">
            Customize grade points, marks cutoffs, and degree category credit targets.
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close settings"
          className="p-1 text-slate-400 hover:text-slate-700 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Default Target Grade */}
      <div className="flex items-center justify-between gap-3 px-3 py-2.5 border border-slate-200 rounded-lg bg-slate-50/70">
        <div>
          <div className="text-xs font-semibold text-slate-800">Default Target Grade</div>
          <div className="text-[11px] text-slate-500">
            Pre-selected grade in Marks Sheet predictions
          </div>
        </div>
        <select
          value={draft.defaultTargetGrade}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, defaultTargetGrade: e.target.value }))
          }
          aria-label="Default target grade"
          className="text-xs font-semibold border border-slate-200 rounded-md px-2.5 py-1.5 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
        >
          {targetGradeKeys.map((g) => (
            <option key={g} value={g}>
              {g} ({draft.gradeCutoffs[g] ?? 0}%)
            </option>
          ))}
        </select>
      </div>

      {/* Grade Scale & Cutoffs */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Grade Points & Percentage Cutoffs
        </div>
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-1.5 text-left font-medium">Grade</th>
                <th className="px-3 py-1.5 text-right font-medium">Points</th>
                <th className="px-3 py-1.5 text-right font-medium">Min % Cutoff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {gradeKeys.map((g) => (
                <tr key={g}>
                  <td className="px-3 py-1.5 font-semibold text-slate-800">{g}</td>
                  <td className="px-3 py-1.5 text-right">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={draft.gradePoints[g] ?? 0}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          gradePoints: {
                            ...prev.gradePoints,
                            [g]: Number(e.target.value || 0)
                          }
                        }))
                      }
                      className="w-16 text-right tabular-nums border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-slate-400"
                    />
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    {g === 'N' ? (
                      <span className="text-[11px] text-slate-400">Below {draft.gradeCutoffs.E ?? 35}%</span>
                    ) : (
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        value={draft.gradeCutoffs[g] ?? 0}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            gradeCutoffs: {
                              ...prev.gradeCutoffs,
                              [g]: Math.max(0, Math.min(100, Number(e.target.value || 0)))
                            }
                          }))
                        }
                        className="w-16 text-right tabular-nums border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Category Targets */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Degree Category Targets
        </div>
        <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
          {draft.categories.map((cat, idx) => (
            <div key={cat.code} className="px-3 py-1.5 flex items-center gap-2 text-xs">
              <span className="w-12 font-mono font-semibold text-slate-700">{cat.code}</span>
              <input
                value={cat.name}
                onChange={(e) => handleCategoryChange(idx, 'name', e.target.value)}
                className="flex-1 min-w-0 border border-slate-200 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
              <input
                type="number"
                min="0"
                step="1"
                value={cat.target}
                onChange={(e) => handleCategoryChange(idx, 'target', e.target.value)}
                className="w-16 text-right tabular-nums border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
              <span className="text-[11px] text-slate-400 w-4">cr</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restore defaults
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
          >
            Save Settings
          </button>
        </div>
      </div>
    </ModalBackdrop>
  );
}
