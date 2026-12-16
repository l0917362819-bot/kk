import React, { useState } from 'react';
import {
  Lang,
  OverlayKey,
  ProfileTelemetry,
  TimeRangeKey,
  UI_COPY,
} from '../../data/telemetryData';

interface DiagnosticDrilldownViewProps {
  profile: ProfileTelemetry;
  lang: Lang;
  selectedBiomarkerId: string;
  biomarkerNotes: Record<string, string>;
  onSelectBiomarkerId: (id: string) => void;
  onSaveBiomarkerNote: (id: string, note: string) => void;
}

const TIME_RANGES: TimeRangeKey[] = ['1H', '24H', '7D', '30D', '90D', 'LAB'];
const OVERLAY_KEYS: OverlayKey[] = ['hrv_glucose', 'rhr_spo2', 'sleep_cortisol'];

export const DiagnosticDrilldownView: React.FC<DiagnosticDrilldownViewProps> = ({
  profile,
  lang,
  selectedBiomarkerId,
  biomarkerNotes,
  onSelectBiomarkerId,
  onSaveBiomarkerNote,
}) => {
  const copy = UI_COPY[lang];
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('24H');
  const [overlay, setOverlay] = useState<OverlayKey>('hrv_glucose');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [selectedBin, setSelectedBin] = useState<number | null>(null);

  const activeSeries = profile.correlation[overlay][timeRange];
  const biomarker =
    profile.biomarkers.find((b) => b.id === selectedBiomarkerId) ||
    profile.biomarkers[0];

  const activeBin = selectedBin !== null ? selectedBin : biomarker.activeBinIndex;

  // Build smooth SVG curves on 320x120
  const pointsA = activeSeries.seriesA.map((v, i) => ({
    x: (i / (activeSeries.seriesA.length - 1)) * 320,
    y: 105 - v,
    v,
  }));
  const pointsB = activeSeries.seriesB.map((v, i) => ({
    x: (i / (activeSeries.seriesB.length - 1)) * 320,
    y: 105 - v,
    v,
  }));

  const buildSmoothPath = (pts: Array<{ x: number; y: number }>) =>
    pts
      .map((p, i) => {
        if (i === 0) return `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        const prev = pts[i - 1];
        const cx = ((prev.x + p.x) / 2).toFixed(1);
        return `C${cx},${prev.y.toFixed(1)} ${cx},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  const pathA = buildSmoothPath(pointsA);
  const pathB = buildSmoothPath(pointsB);

  const handleLogNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onSaveBiomarkerNote(biomarker.id, noteInput.trim());
    setNoteInput('');
  };

  const rangeDisplay = timeRange === 'LAB' ? copy.diagnostics.labBadge : timeRange;

  return (
    <section className="flex flex-col gap-gutter-md" aria-label={copy.diagnostics.title}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          {copy.diagnostics.title}
        </h1>
        <span className="font-mono text-mono-sm text-primary shrink-0 whitespace-nowrap">
          {copy.diagnostics.syncTag}
        </span>
      </div>

      {/* Time-Range Selector */}
      <div
        role="tablist"
        aria-label={lang === 'en' ? 'Time range selector' : '時間範圍選擇'}
        className="grid grid-cols-6 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant"
      >
        {TIME_RANGES.map((tr) => {
          const isActive = timeRange === tr;
          return (
            <button
              key={tr}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTimeRange(tr)}
              className={`py-gutter-xs rounded-sm font-mono text-mono-sm transition-colors cursor-pointer ${
                isActive
                  ? 'bg-surface-container-high text-primary border border-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tr === 'LAB' ? copy.diagnostics.labBadge : tr}
            </button>
          );
        })}
      </div>

      {/* Multi-Metric Overlay Toggles */}
      <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
        {OVERLAY_KEYS.map((key) => {
          const isActive = overlay === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setOverlay(key)}
              className={`shrink-0 whitespace-nowrap px-gutter-sm py-gutter-xs rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                isActive
                  ? 'bg-primary-container text-on-primary-container border-primary'
                  : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {copy.diagnostics.overlays[key]}
            </button>
          );
        })}
      </div>

      {/* Multi-Series Correlation Chart */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <span className="font-title text-title-md text-on-surface">
            {rangeDisplay} {copy.diagnostics.overlaySuffix}
          </span>
          <span className="font-mono text-mono-sm text-success tabular-nums shrink-0 whitespace-nowrap">
            {activeSeries.rValue}
          </span>
        </header>

        <svg
          viewBox="0 0 320 120"
          className="w-full h-32 cursor-crosshair"
          aria-label="Multi-series telemetry correlation chart"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <line x1="0" y1="30" x2="320" y2="30" stroke="#242D40" strokeDasharray="3 3" />
          <line x1="0" y1="60" x2="320" y2="60" stroke="#242D40" strokeDasharray="3 3" />
          <line x1="0" y1="90" x2="320" y2="90" stroke="#242D40" strokeDasharray="3 3" />

          <path d={pathA} fill="none" stroke="#00E5FF" strokeWidth="2" />
          <path d={pathB} fill="none" stroke="#10B981" strokeWidth="2" strokeDasharray="4 2" />

          {hoverIdx !== null && (
            <>
              <line
                x1={pointsA[hoverIdx].x}
                y1="10"
                x2={pointsA[hoverIdx].x}
                y2="110"
                stroke="#5A5E69"
                strokeDasharray="2 2"
              />
              <circle cx={pointsA[hoverIdx].x} cy={pointsA[hoverIdx].y} r="3.5" fill="#00E5FF" />
              <circle cx={pointsB[hoverIdx].x} cy={pointsB[hoverIdx].y} r="3.5" fill="#10B981" />
            </>
          )}

          {pointsA.map((p, idx) => (
            <rect
              key={idx}
              x={Math.max(0, p.x - 16)}
              y={0}
              width={32}
              height={120}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
            />
          ))}
        </svg>

        <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant">
          <span className="text-primary">
            ● {activeSeries.legendA[lang]}
            {hoverIdx !== null ? ` (${pointsA[hoverIdx].v})` : ''}
          </span>
          <span className="text-success">
            --- {activeSeries.legendB[lang]}
            {hoverIdx !== null ? ` (${pointsB[hoverIdx].v})` : ''}
          </span>
        </div>
      </article>

      {/* Biomarker Switcher Strip */}
      <div className="flex items-center gap-gutter-xs overflow-x-auto pb-gutter-xs">
        {profile.biomarkers.map((b) => {
          const active = b.id === biomarker.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                onSelectBiomarkerId(b.id);
                setSelectedBin(null);
              }}
              className={`shrink-0 whitespace-nowrap px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm border transition-colors cursor-pointer ${
                active
                  ? 'bg-surface-container-high border-primary text-primary'
                  : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {b.id.toUpperCase()}
            </button>
          );
        })}
      </div>

      {/* Biomarker Detail Card */}
      <article className="bg-surface-container border border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              {biomarker.drawerTitle[lang]}
            </h2>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {biomarker.refRange[lang]}
            </span>
          </div>
          <span
            className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm shrink-0 ${
              biomarker.tone === 'success'
                ? 'bg-success-container text-on-success-container'
                : biomarker.tone === 'secondary'
                ? 'bg-secondary-container text-on-secondary-container'
                : 'bg-warning-container text-on-warning-container'
            }`}
          >
            {biomarker.fullStatus[lang]}
          </span>
        </header>

        <div className="flex items-baseline justify-between bg-surface border border-outline-variant rounded p-gutter-md">
          <span className="font-mono text-mono-xl text-primary tabular-nums">
            {biomarker.value}
          </span>
          <span className="font-mono text-mono-sm text-success tabular-nums">
            {biomarker.percentileText[lang]}
          </span>
        </div>

        {/* Historical Distribution Histogram */}
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {copy.diagnostics.distTitle}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              n = {biomarker.nCount} {copy.diagnostics.testsCount}
            </span>
          </div>
          <div className="h-20 flex items-end gap-1.5 bg-surface border border-outline-variant rounded p-gutter-sm">
            {biomarker.histogramBins.map((heightPct, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedBin(idx)}
                style={{ height: `${heightPct}%` }}
                aria-label={`Histogram bin ${idx + 1}`}
                className={`flex-1 rounded-sm transition-colors cursor-pointer ${
                  activeBin === idx
                    ? 'bg-primary'
                    : 'bg-outline-variant hover:bg-primary/60'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
            <span>{biomarker.histogramAxis[0]}</span>
            <span className="text-primary">{biomarker.histogramAxis[1]}</span>
            <span>{biomarker.histogramAxis[2]}</span>
          </div>
        </div>

        {/* Note & Symptom Tagging */}
        <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            {copy.diagnostics.symptomTitle}
          </span>
          <form onSubmit={handleLogNote} className="flex items-center gap-gutter-sm">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={copy.diagnostics.notePlaceholder}
              className="flex-1 bg-surface border border-outline-variant rounded px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 whitespace-nowrap px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 cursor-pointer"
            >
              {copy.diagnostics.logBtn}
            </button>
          </form>
          <p className="font-mono text-mono-sm text-on-surface-variant">
            {copy.diagnostics.latestNotePrefix}
            {biomarkerNotes[biomarker.id] || copy.diagnostics.defaultNote}
          </p>
        </div>
      </article>

      <p className="font-body text-body-sm text-on-surface-variant text-center px-gutter-md">
        {copy.disclaimer}
      </p>
    </section>
  );
};
