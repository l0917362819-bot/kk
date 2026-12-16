import React, { useState, useEffect } from 'react';
import { BiomarkerItem, Lang, UI_COPY } from '../data/telemetryData';

interface BiomarkerDrawerProps {
  biomarker: BiomarkerItem | null;
  lang: Lang;
  savedNote?: string;
  onClose: () => void;
  onSaveNote: (biomarkerId: string, note: string) => void;
  onOpenDrilldown: (biomarkerId: string) => void;
}

export const BiomarkerDrawer: React.FC<BiomarkerDrawerProps> = ({
  biomarker,
  lang,
  savedNote,
  onClose,
  onSaveNote,
  onOpenDrilldown,
}) => {
  const [noteInput, setNoteInput] = useState('');
  const [selectedBin, setSelectedBin] = useState<number | null>(null);
  const copy = UI_COPY[lang];

  useEffect(() => {
    setSelectedBin(biomarker ? biomarker.activeBinIndex : null);
    setNoteInput('');
  }, [biomarker]);

  if (!biomarker) return null;

  const toneBadgeClass =
    biomarker.tone === 'success'
      ? 'bg-success-container text-on-success-container'
      : biomarker.tone === 'secondary'
      ? 'bg-secondary-container text-on-secondary-container'
      : biomarker.tone === 'warning'
      ? 'bg-warning-container text-on-warning-container'
      : 'bg-error-container text-on-error-container';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onSaveNote(biomarker.id, noteInput.trim());
    setNoteInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/80 flex items-end justify-center p-gutter-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md dock-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h3 id="drawer-title" className="font-headline text-headline-md text-on-surface">
              {biomarker.drawerTitle[lang]}
            </h3>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {biomarker.refRange[lang]}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close biomarker drawer' : '關閉生物標記詳情'}
            className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface flex items-center justify-center hover:border-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex items-baseline justify-between bg-surface border border-outline-variant rounded p-gutter-md">
          <span className="font-mono text-mono-xl text-primary tabular-nums">
            {biomarker.value}
          </span>
          <span className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${toneBadgeClass}`}>
            {biomarker.fullStatus[lang]}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {copy.modals.drawerHistTitle}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              n = {biomarker.nCount}
            </span>
          </div>
          <div className="h-16 flex items-end gap-1.5 bg-surface border border-outline-variant rounded p-gutter-sm">
            {biomarker.histogramBins.map((heightPct, idx) => {
              const isHighlighted = selectedBin === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedBin(idx)}
                  style={{ height: `${heightPct}%` }}
                  aria-label={`Bin ${idx + 1}: ${heightPct}%`}
                  className={`flex-1 rounded-sm transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-primary'
                      : 'bg-outline-variant hover:bg-primary/60'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
            <span>{biomarker.histogramAxis[0]}</span>
            <span className="text-primary">{biomarker.histogramAxis[1]}</span>
            <span>{biomarker.histogramAxis[2]}</span>
          </div>
        </div>

        <p className="font-body text-body-md text-on-surface-variant">
          {savedNote ? (
            <span className="text-primary font-mono text-mono-sm">
              {lang === 'en' ? 'Logged: ' : '已記錄：'}
              {savedNote}
            </span>
          ) : (
            biomarker.note[lang]
          )}
        </p>

        <form onSubmit={handleSave} className="flex items-center gap-gutter-sm">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder={copy.modals.drawerPlaceholder}
            className="flex-1 bg-surface border border-outline-variant rounded px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 cursor-pointer shrink-0"
          >
            {copy.modals.saveBtn}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            onOpenDrilldown(biomarker.id);
            onClose();
          }}
          className="w-full py-gutter-xs rounded bg-surface-container-high border border-outline-variant hover:border-primary text-primary font-label text-label-sm transition-colors cursor-pointer"
        >
          {lang === 'en' ? 'Open in Diagnostic Drill-Down →' : '前往診斷深度分析 →'}
        </button>
      </div>
    </div>
  );
};
