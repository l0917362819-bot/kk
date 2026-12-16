import React, { useState } from 'react';
import { Lang, ProfileTelemetry, UI_COPY } from '../../data/telemetryData';

interface LongitudinalTrendsViewProps {
  profile: ProfileTelemetry;
  lang: Lang;
}

export const LongitudinalTrendsView: React.FC<LongitudinalTrendsViewProps> = ({
  profile,
  lang,
}) => {
  const copy = UI_COPY[lang];
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(29);
  const [hoverTrajIdx, setHoverTrajIdx] = useState<number | null>(null);

  const flagCount = profile.heatmapDays.filter(
    (d) => d.status === 'strain' || d.status === 'anomaly'
  ).length;
  const inspectedDay = profile.heatmapDays[selectedDayIdx];

  // Build trajectory points on 320x96
  const readinessPts = profile.trajectory.readinessSeries.map((y, i) => ({
    x: (i / (profile.trajectory.readinessSeries.length - 1)) * 320,
    y,
  }));
  const strainPts = profile.trajectory.strainSeries.map((y, i) => ({
    x: (i / (profile.trajectory.strainSeries.length - 1)) * 320,
    y,
  }));

  const readinessPath = readinessPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y}`)
    .join(' ');
  const strainPath = strainPts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y}`)
    .join(' ');

  return (
    <section className="flex flex-col gap-gutter-md" aria-label={copy.trends.title}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface">
          {copy.trends.title}
        </h1>
        <span className="font-mono text-mono-sm text-secondary shrink-0 whitespace-nowrap">
          {copy.trends.cohortTag}
        </span>
      </div>

      {/* 30-Day Anomaly Heatmap */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              grid_on
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              {copy.trends.heatmapTitle}
            </h2>
          </div>
          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-warning-container text-on-warning-container font-mono text-mono-sm shrink-0">
            {flagCount} {copy.trends.flags}
          </span>
        </header>

        <div className="grid grid-cols-10 gap-gutter-xs" role="grid" aria-label={copy.trends.heatmapTitle}>
          {profile.heatmapDays.map((d, idx) => {
            const bgClass =
              d.status === 'today'
                ? 'bg-primary'
                : d.status === 'anomaly'
                ? 'bg-error'
                : d.status === 'strain'
                ? 'bg-warning'
                : 'bg-success';
            const isSelected = selectedDayIdx === idx;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedDayIdx(idx)}
                aria-label={`${d.dateLabel}: Readiness ${d.readiness}`}
                style={{ opacity: isSelected ? 1 : d.opacity / 100 }}
                className={`h-6 rounded-sm transition-transform cursor-pointer ${bgClass} ${
                  isSelected ? 'ring-2 ring-on-surface scale-105' : 'hover:scale-105'
                }`}
              />
            );
          })}
        </div>

        {/* Selected Day Inspection Bar */}
        {inspectedDay && (
          <div className="bg-surface border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between font-mono text-mono-sm">
              <span className="text-primary">{inspectedDay.dateLabel}</span>
              <span className="text-on-surface tabular-nums">
                R {inspectedDay.readiness} · HRV {inspectedDay.hrv}ms · RHR {inspectedDay.rhr}
              </span>
            </div>
            <span className="font-body text-body-sm text-on-surface-variant">
              {inspectedDay.summary[lang]}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant">
          <span className="text-success">{copy.trends.legendBaseline}</span>
          <span className="text-warning">{copy.trends.legendStrain}</span>
          <span className="text-error">{copy.trends.legendAnomaly}</span>
        </div>
      </article>

      {/* Readiness vs. Strain Trajectory */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface">
            {copy.trends.trajectoryTitle}
          </h2>
          <span className="font-mono text-mono-sm text-success tabular-nums shrink-0">
            {profile.trajectory.acwr}
          </span>
        </header>

        <svg
          viewBox="0 0 320 96"
          className="w-full h-24 cursor-crosshair"
          aria-label={copy.trends.trajectoryTitle}
          onMouseLeave={() => setHoverTrajIdx(null)}
        >
          <line x1="0" y1="24" x2="320" y2="24" stroke="#242D40" strokeDasharray="3 3" />
          <line x1="0" y1="48" x2="320" y2="48" stroke="#242D40" strokeDasharray="3 3" />
          <line x1="0" y1="72" x2="320" y2="72" stroke="#242D40" strokeDasharray="3 3" />
          <path d={readinessPath} fill="none" stroke="#00E5FF" strokeWidth="2" />
          <path d={strainPath} fill="none" stroke="#F59E0B" strokeWidth="1.8" strokeDasharray="4 2" />
          {hoverTrajIdx !== null && (
            <>
              <line
                x1={readinessPts[hoverTrajIdx].x}
                y1="6"
                x2={readinessPts[hoverTrajIdx].x}
                y2="90"
                stroke="#5A5E69"
                strokeDasharray="2 2"
              />
              <circle cx={readinessPts[hoverTrajIdx].x} cy={readinessPts[hoverTrajIdx].y} r="3" fill="#00E5FF" />
              <circle cx={strainPts[hoverTrajIdx].x} cy={strainPts[hoverTrajIdx].y} r="3" fill="#F59E0B" />
            </>
          )}
          {readinessPts.map((pt, idx) => (
            <rect
              key={idx}
              x={Math.max(0, pt.x - 20)}
              y={0}
              width={40}
              height={96}
              fill="transparent"
              onMouseEnter={() => setHoverTrajIdx(idx)}
              onClick={() => setHoverTrajIdx(idx)}
            />
          ))}
        </svg>

        <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant">
          <span className="text-primary">
            {copy.trends.readinessLegend}{' '}
            {hoverTrajIdx !== null
              ? Math.round(108 - readinessPts[hoverTrajIdx].y)
              : profile.readinessScore}
          </span>
          <span className="text-warning">
            {copy.trends.strainLegend}{' '}
            {hoverTrajIdx !== null
              ? ((88 - strainPts[hoverTrajIdx].y) / 3.2).toFixed(1)
              : profile.trajectory.strainValue}
          </span>
        </div>
      </article>

      {/* Circadian Phase & Multi-Axis Radar */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">
              bedtime
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              {copy.trends.radarTitle}
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-secondary tabular-nums shrink-0">
            {profile.circadian.phaseShift[lang]}
          </span>
        </header>

        <div className="grid grid-cols-5 gap-gutter-md items-center bg-surface border border-outline-variant rounded p-gutter-md">
          <div className="col-span-3 flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between font-mono text-mono-sm">
              <span className="text-on-surface-variant">{copy.trends.vo2Label}</span>
              <span className="text-primary tabular-nums">{profile.circadian.vo2Score}</span>
            </div>
            <div className="flex items-center justify-between font-mono text-mono-sm">
              <span className="text-on-surface-variant">{copy.trends.autonomicLabel}</span>
              <span className="text-success tabular-nums">{profile.circadian.autonomicScore}</span>
            </div>
            <div className="flex items-center justify-between font-mono text-mono-sm">
              <span className="text-on-surface-variant">{copy.trends.metabolicLabel}</span>
              <span className="text-success tabular-nums">{profile.circadian.metabolicScore}</span>
            </div>
            <div className="flex items-center justify-between font-mono text-mono-sm">
              <span className="text-on-surface-variant">{copy.trends.circadianLabel}</span>
              <span className="text-secondary tabular-nums">{profile.circadian.circadianScore}</span>
            </div>
          </div>
          <div className="col-span-2 flex justify-center">
            <svg viewBox="0 0 100 100" className="w-24 h-24" aria-label="Physiological multi-axis radar">
              <polygon
                points="50,10 88,38 74,84 26,84 12,38"
                fill="none"
                stroke="#242D40"
                strokeWidth="1"
              />
              <polygon
                points="50,26 72,42 64,70 36,70 28,42"
                fill="none"
                stroke="#242D40"
                strokeWidth="1"
              />
              <polygon
                points={profile.circadian.radarPoints}
                fill="#A78BFA"
                fillOpacity="0.22"
                stroke="#A78BFA"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </article>

      <p className="font-body text-body-sm text-on-surface-variant text-center px-gutter-md">
        {copy.disclaimer}
      </p>
    </section>
  );
};
