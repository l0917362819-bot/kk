import React, { useState, useEffect } from 'react';
import {
  Lang,
  ProfileTelemetry,
  UI_COPY,
  VitalsLogEntry,
} from '../../data/telemetryData';

interface GuidedScansViewProps {
  profile: ProfileTelemetry;
  lang: Lang;
  logs: VitalsLogEntry[];
  autoStartTilt: boolean;
  lastOrthostaticResult: string;
  onConsumeAutoStart: () => void;
  onAddLog: (entry: Omit<VitalsLogEntry, 'id'>) => void;
  onCompleteTilt: (delta: string) => void;
}

export const GuidedScansView: React.FC<GuidedScansViewProps> = ({
  profile,
  lang,
  logs,
  autoStartTilt,
  lastOrthostaticResult,
  onConsumeAutoStart,
  onAddLog,
  onCompleteTilt,
}) => {
  const copy = UI_COPY[lang];
  const [activeProtocol, setActiveProtocol] = useState<'tilt' | 'ecg' | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [customInput, setCustomInput] = useState('');

  const totalSec = activeProtocol === 'tilt' ? 60 : 30;

  useEffect(() => {
    if (autoStartTilt) {
      setActiveProtocol('tilt');
      setElapsedSec(0);
      onConsumeAutoStart();
    }
  }, [autoStartTilt, onConsumeAutoStart]);

  useEffect(() => {
    if (!activeProtocol) return;
    const interval = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= totalSec) {
          return totalSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeProtocol, totalSec]);

  useEffect(() => {
    if (!activeProtocol || elapsedSec < totalSec) return;
    const now = new Date();
    const hhmm = now.toTimeString().slice(0, 5);
    if (activeProtocol === 'tilt') {
      const deltaStr = profile.id === 'ev' ? '+10' : '+15';
      onCompleteTilt(deltaStr);
      onAddLog({
        time: hhmm,
        text: {
          en: `60s Orthostatic Tilt Check (${deltaStr} bpm Δ)`,
          zh: `60 秒姿勢性自主神經測試 (${deltaStr} bpm Δ)`,
        },
        status: { en: 'Verified', zh: '已驗證' },
        tone: 'success',
      });
    } else {
      onAddLog({
        time: hhmm,
        text: {
          en: `30s Lead-I ECG Snapshot (QTc ${profile.ecgSummary.qtc}ms)`,
          zh: `30 秒 Lead-I 心電圖快照 (QTc ${profile.ecgSummary.qtc}ms)`,
        },
        status: { en: 'Sinus', zh: '竇性' },
        tone: 'primary',
      });
    }
    setActiveProtocol(null);
    setElapsedSec(0);
  }, [activeProtocol, elapsedSec, totalSec, profile, onCompleteTilt, onAddLog]);

  const handleQuickTag = (tagText: string) => {
    const now = new Date();
    const hhmm = now.toTimeString().slice(0, 5);
    onAddLog({
      time: hhmm,
      text: { en: tagText, zh: tagText },
      status: { en: 'Logged', zh: '已記錄' },
      tone: 'primary',
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const now = new Date();
    const hhmm = now.toTimeString().slice(0, 5);
    onAddLog({
      time: hhmm,
      text: { en: customInput.trim(), zh: customInput.trim() },
      status: { en: 'Logged', zh: '已記錄' },
      tone: 'primary',
    });
    setCustomInput('');
  };

  const tiltPhaseText =
    elapsedSec < 30
      ? lang === 'en'
        ? `Supine Rest · ${30 - elapsedSec}s remaining`
        : `仰臥靜息階段 · 剩餘 ${30 - elapsedSec} 秒`
      : lang === 'en'
      ? `Standing Orthostatic Hold · ${60 - elapsedSec}s remaining`
      : `站立姿勢維持 · 剩餘 ${60 - elapsedSec} 秒`;

  return (
    <section className="flex flex-col gap-gutter-md" aria-label={copy.scans.title}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          {copy.scans.title}
        </h1>
        <span
          className={`font-mono text-mono-sm shrink-0 whitespace-nowrap ${
            activeProtocol ? 'text-warning' : 'text-primary'
          }`}
        >
          {activeProtocol ? copy.scans.runningTag : copy.scans.readyTag}
        </span>
      </div>

      {/* Protocol 1: Orthostatic Tilt */}
      <article className="bg-surface-container border border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              accessibility_new
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              {copy.scans.tiltTitle}
            </h2>
          </div>
          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-mono text-mono-sm shrink-0">
            {copy.scans.tiltBadge}
          </span>
        </header>

        <p className="font-body text-body-sm text-on-surface-variant">
          {copy.scans.tiltDesc}
        </p>

        {activeProtocol === 'tilt' && (
          <div className="bg-surface border border-primary/50 rounded p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between font-mono text-mono-sm">
              <span className="text-primary">{tiltPhaseText}</span>
              <span className="text-on-surface tabular-nums">
                {elapsedSec}s / 60s
              </span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${(elapsedSec / 60) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => setElapsedSec(60)}
                className="px-gutter-sm py-gutter-xs rounded bg-primary-container text-on-primary-container font-label text-label-sm cursor-pointer"
              >
                {lang === 'en' ? 'Complete Now' : '立即完成紀錄'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveProtocol(null);
                  setElapsedSec(0);
                }}
                className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high text-on-surface-variant font-label text-label-sm cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : '取消'}
              </button>
            </div>
          </div>
        )}

        <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {copy.scans.lastRecord}{' '}
            {lastOrthostaticResult || profile.ecgSummary.orthostaticDelta} bpm
          </span>
          <button
            type="button"
            onClick={() => {
              setActiveProtocol('tilt');
              setElapsedSec(0);
            }}
            className="shrink-0 whitespace-nowrap px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 cursor-pointer"
          >
            {copy.scans.startProtocol}
          </button>
        </footer>
      </article>

      {/* Protocol 2: 30s ECG Snapshot */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">
              ecg_heart
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              {copy.scans.ecgTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveProtocol('ecg');
              setElapsedSec(0);
            }}
            className="shrink-0 whitespace-nowrap px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline-variant hover:border-primary text-primary font-label text-label-sm cursor-pointer"
          >
            {copy.scans.ecgCapture}
          </button>
        </header>
        <p className="font-body text-body-sm text-on-surface-variant">
          {copy.scans.ecgDesc}
        </p>

        {activeProtocol === 'ecg' && (
          <div className="bg-surface border border-success/50 rounded p-gutter-md flex flex-col gap-gutter-sm mt-gutter-xs">
            <div className="flex items-center justify-between font-mono text-mono-sm">
              <span className="text-success">
                {lang === 'en' ? 'Capturing 250Hz Lead-I...' : '擷取 250Hz Lead-I 波形...'}
              </span>
              <span className="text-on-surface tabular-nums">{elapsedSec}s / 30s</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-success transition-all duration-200"
                style={{ width: `${(elapsedSec / 30) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => setElapsedSec(30)}
                className="px-gutter-sm py-gutter-xs rounded bg-success-container text-on-success-container font-label text-label-sm cursor-pointer"
              >
                {lang === 'en' ? 'Complete Now' : '立即完成擷取'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveProtocol(null);
                  setElapsedSec(0);
                }}
                className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high text-on-surface-variant font-label text-label-sm cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : '取消'}
              </button>
            </div>
          </div>
        )}
      </article>

      {/* Symptom & Context Tagging Log */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface">
            {copy.scans.logTitle}
          </h2>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {logs.length} {copy.scans.todayCount}
          </span>
        </header>

        <div className="flex flex-wrap gap-gutter-sm">
          {copy.scans.quickTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleQuickTag(tag)}
              className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface font-label text-label-sm transition-colors cursor-pointer"
            >
              + {tag}
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomSubmit} className="flex items-center gap-gutter-sm">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder={copy.scans.customPlaceholder}
            className="flex-1 bg-surface border border-outline-variant rounded px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 whitespace-nowrap px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 cursor-pointer"
          >
            {copy.scans.addBtn}
          </button>
        </form>

        <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
          {logs.map((entry) => {
            const statusToneClass =
              entry.tone === 'success'
                ? 'text-success'
                : entry.tone === 'secondary'
                ? 'text-secondary'
                : entry.tone === 'warning'
                ? 'text-warning'
                : 'text-primary';
            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-gutter-sm font-mono text-mono-sm"
              >
                <span className="text-on-surface truncate">
                  {entry.time} · {entry.text[lang]}
                </span>
                <span className={`shrink-0 ${statusToneClass}`}>{entry.status[lang]}</span>
              </div>
            );
          })}
        </div>
      </article>

      <p className="font-body text-body-sm text-on-surface-variant text-center px-gutter-md">
        {copy.disclaimer}
      </p>
    </section>
  );
};
