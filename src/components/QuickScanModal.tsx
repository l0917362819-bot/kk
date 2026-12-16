import React, { useEffect, useState } from 'react';
import { Lang, UI_COPY } from '../data/telemetryData';

interface QuickScanModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onCompleteSnapshot: (summary: string) => void;
}

export const QuickScanModal: React.FC<QuickScanModalProps> = ({
  open,
  lang,
  onClose,
  onCompleteSnapshot,
}) => {
  const [progress, setProgress] = useState(0);
  const copy = UI_COPY[lang];

  useEffect(() => {
    if (!open) {
      setProgress(0);
      return;
    }
    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 5));
    }, 100);
    return () => clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const isLocked = progress >= 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/85 flex items-center justify-center p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-surface-container border border-primary rounded-lg p-gutter-lg flex flex-col gap-gutter-md dock-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              ecg_heart
            </span>
            <h3 id="scan-modal-title" className="font-headline text-headline-md text-on-surface">
              {copy.modals.scanTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close scan modal' : '關閉掃描視窗'}
            className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface flex items-center justify-center hover:border-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="bg-surface border border-outline-variant rounded p-gutter-md flex flex-col items-center gap-gutter-sm">
          <span className="font-mono text-mono-xl text-primary tabular-nums">
            250 Hz
          </span>
          <svg viewBox="0 0 280 40" className="w-full h-10" aria-hidden="true">
            <path
              d="M0,22 L20,22 L24,19 L28,22 L38,22 L41,25 L45,5 L49,34 L53,22 L62,22 Q68,15 74,22 L100,22 L104,19 L108,22 L118,22 L121,25 L125,5 L129,34 L133,22 L142,22 Q148,15 154,22 L180,22 L184,19 L188,22 L198,22 L201,25 L205,5 L209,34 L213,22 L222,22 Q228,15 234,22 L280,22"
              fill="none"
              stroke="#00E5FF"
              strokeWidth="1.6"
              strokeDasharray="320"
              className="ecg-sweep"
            />
          </svg>
          <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-150 ${
                isLocked ? 'bg-success' : 'bg-primary'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="font-body text-body-sm text-on-surface-variant text-center">
            {copy.modals.scanDesc}
          </span>
          <span className="font-mono text-mono-sm text-success tabular-nums">
            {isLocked
              ? lang === 'en'
                ? 'SNR 99.6% · QTc 408ms · PR 156ms'
                : 'SNR 99.6% · QTc 408ms · PR 156ms'
              : `${lang === 'en' ? 'Locking Optical & Lead-I' : '正在鎖定光學與心電訊號'} · ${progress}%`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            onCompleteSnapshot(
              lang === 'en'
                ? 'Lead-I ECG Snapshot (QTc 408ms · Sinus)'
                : 'Lead-I 心電圖快照 (QTc 408ms · 竇性心律)'
            );
            onClose();
          }}
          className="w-full py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 cursor-pointer"
        >
          {copy.modals.completeSnapshot}
        </button>
      </div>
    </div>
  );
};
