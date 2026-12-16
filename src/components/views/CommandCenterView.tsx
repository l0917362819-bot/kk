import React, { useState } from 'react';
import {
  BiomarkerItem,
  Lang,
  ProfileTelemetry,
  TabId,
  UI_COPY,
} from '../../data/telemetryData';

interface CommandCenterViewProps {
  profile: ProfileTelemetry;
  lang: Lang;
  lastOrthostaticResult: string;
  onSelectBiomarker: (biomarker: BiomarkerItem) => void;
  onSwitchTab: (tab: TabId) => void;
  onStartSuggestedCheck: () => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  profile,
  lang,
  lastOrthostaticResult,
  onSelectBiomarker,
  onSwitchTab,
  onStartSuggestedCheck,
}) => {
  const copy = UI_COPY[lang];
  const [hoveredHrvIdx, setHoveredHrvIdx] = useState<number | null>(null);
  const [hoveredGlucoseIdx, setHoveredGlucoseIdx] = useState<number | null>(null);

  // Build 14-day RMSSD sparkline path from profile.ecgSummary.rmssd14d
  const rmssd = profile.ecgSummary.rmssd14d;
  const minHrv = 50;
  const maxHrv = 75;
  const hrvPoints = rmssd.map((val, idx) => {
    const x = (idx / (rmssd.length - 1)) * 320;
    const y = 34 - ((val - minHrv) / (maxHrv - minHrv)) * 26;
    return { x, y, val };
  });
  const hrvLinePath = hrvPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
  const hrvBandPath = `${hrvLinePath.replace(
    /^M/,
    'M'
  )} L320,31 L0,31 Z`;

  // Build 24h CGM smooth polyline from profile.metabolic.glucoseCurve
  const glucoseArr = profile.metabolic.glucoseCurve;
  const glucosePoints = glucoseArr.map((val, idx) => {
    const x = (idx / (glucoseArr.length - 1)) * 320;
    const y = 40 - ((val - 70) / (140 - 70)) * 32;
    return { x, y, val };
  });
  const glucosePath = glucosePoints
    .map((p, i) => {
      if (i === 0) return `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      const prev = glucosePoints[i - 1];
      const cx = ((prev.x + p.x) / 2).toFixed(1);
      return `C${cx},${prev.y.toFixed(1)} ${cx},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const activeHrv =
    hoveredHrvIdx !== null ? hrvPoints[hoveredHrvIdx] : hrvPoints[hrvPoints.length - 1];
  const activeGlucose =
    hoveredGlucoseIdx !== null
      ? glucosePoints[hoveredGlucoseIdx]
      : glucosePoints[glucosePoints.length - 1];

  return (
    <section className="flex flex-col gap-gutter-md" aria-label="Command Center">
      {/* 2A. AUTONOMIC & CARDIOVASCULAR MODULE */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-xs">
          <div className="flex items-center gap-gutter-xs min-w-0">
            <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
              cardiology
            </span>
            <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
              {copy.command.autonomicTitle}
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-primary tabular-nums shrink-0 whitespace-nowrap">
            {copy.command.leadTag}
          </span>
        </header>

        {/* Real-Time ECG Rhythm Strip Preview */}
        <div className="bg-surface border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {profile.ecgSummary.rhythm[lang]} · QTc {profile.ecgSummary.qtc}ms
            </span>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              PR {profile.ecgSummary.pr}ms
            </span>
          </div>
          <svg viewBox="0 0 320 46" className="w-full h-11" aria-label="Real-time ECG Lead-I waveform">
            <path
              d="M0,26 L18,26 L22,23 L26,26 L34,26 L37,29 L41,6 L45,38 L49,26 L58,26 Q64,19 70,26 L92,26 L96,23 L100,26 L108,26 L111,29 L115,5 L119,39 L123,26 L132,26 Q138,19 144,26 L166,26 L170,23 L174,26 L182,26 L185,29 L189,7 L193,37 L197,26 L206,26 Q212,19 218,26 L240,26 L244,23 L248,26 L256,26 L259,29 L263,6 L267,38 L271,26 L280,26 Q286,19 292,26 L320,26"
              fill="none"
              stroke="#00E5FF"
              strokeWidth="1.6"
              strokeLinejoin="round"
              strokeOpacity="0.25"
            />
            <path
              d="M0,26 L18,26 L22,23 L26,26 L34,26 L37,29 L41,6 L45,38 L49,26 L58,26 Q64,19 70,26 L92,26 L96,23 L100,26 L108,26 L111,29 L115,5 L119,39 L123,26 L132,26 Q138,19 144,26 L166,26 L170,23 L174,26 L182,26 L185,29 L189,7 L193,37 L197,26 L206,26 Q212,19 218,26 L240,26 L244,23 L248,26 L256,26 L259,29 L263,6 L267,38 L271,26 L280,26 Q286,19 292,26 L320,26"
              fill="none"
              stroke="#00E5FF"
              strokeWidth="1.6"
              strokeLinejoin="round"
              strokeDasharray="160 160"
              className="ecg-sweep"
            />
          </svg>
        </div>

        {/* 2x2 Bento Metrics */}
        <div className="grid grid-cols-2 gap-gutter-sm">
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {copy.command.restingHr}
            </span>
            <div className="flex items-baseline gap-gutter-xs">
              <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                {profile.ecgSummary.rhr}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">bpm</span>
            </div>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                profile.id === 'ev' ? 'text-success' : 'text-warning'
              }`}
            >
              {profile.ecgSummary.rhrDelta}
            </span>
          </div>

          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {copy.command.hrvRmssd}
            </span>
            <div className="flex items-baseline gap-gutter-xs">
              <span className="font-mono text-mono-lg text-primary tabular-nums">
                {profile.ecgSummary.hrv}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">ms</span>
            </div>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {profile.ecgSummary.hrvBand}
            </span>
          </div>

          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {copy.command.orthostaticDelta}
            </span>
            <div className="flex items-baseline gap-gutter-xs">
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {lastOrthostaticResult || profile.ecgSummary.orthostaticDelta}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">bpm</span>
            </div>
            <span
              className={`font-mono text-mono-sm ${
                profile.id === 'ev' ? 'text-success' : 'text-warning'
              }`}
            >
              {profile.ecgSummary.orthostaticNote[lang]}
            </span>
          </div>

          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {copy.command.bpTrend}
            </span>
            <div className="flex items-baseline gap-gutter-xs">
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {profile.ecgSummary.bpTrend}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">mmHg</span>
            </div>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              {profile.ecgSummary.bpMap}
            </span>
          </div>
        </div>

        {/* 14-Day HRV Baseline Band Sparkline */}
        <div className="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.command.rmssdCorridor}
            </span>
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              {hoveredHrvIdx !== null
                ? `D-${13 - hoveredHrvIdx}: ${activeHrv.val} ms`
                : profile.ecgSummary.rmssdPercentile}
            </span>
          </div>
          <svg
            viewBox="0 0 320 42"
            className="w-full h-10 cursor-crosshair"
            aria-label="14-day HRV baseline band"
            onMouseLeave={() => setHoveredHrvIdx(null)}
          >
            <rect x="0" y="10" width="320" height="20" fill="#00E5FF" fillOpacity="0.08" />
            <path d={hrvBandPath} fill="#00E5FF" fillOpacity="0.12" />
            <path
              d={hrvLinePath}
              fill="none"
              stroke="#00E5FF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {hrvPoints.map((pt, idx) => (
              <rect
                key={idx}
                x={Math.max(0, pt.x - 11)}
                y={0}
                width={22}
                height={42}
                fill="transparent"
                onMouseEnter={() => setHoveredHrvIdx(idx)}
                onClick={() => setHoveredHrvIdx(idx)}
              />
            ))}
            <circle cx={activeHrv.x} cy={activeHrv.y} r="3" fill="#00E5FF" />
          </svg>
        </div>
      </article>

      {/* 2B. METABOLIC & BIOENERGETIC MODULE */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">
              bolt
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              {copy.command.metabolicTitle}
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-success tabular-nums">
            TIR {profile.metabolic.tir}
          </span>
        </header>

        {/* Continuous Glycemic Curve */}
        <div className="bg-surface border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="font-label text-label-sm text-on-surface-variant uppercase block">
                {copy.command.cgmLabel}
              </span>
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums">
                  {activeGlucose.val}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  mg/dL · {profile.metabolic.glucoseCv}
                </span>
              </div>
            </div>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              {hoveredGlucoseIdx !== null
                ? `${hoveredGlucoseIdx * 2}:00`
                : profile.metabolic.trendRate}
            </span>
          </div>
          <svg
            viewBox="0 0 320 48"
            className="w-full h-12 cursor-crosshair"
            aria-label="24-hour continuous glucose curve"
            onMouseLeave={() => setHoveredGlucoseIdx(null)}
          >
            <rect x="0" y="10" width="320" height="24" fill="#10B981" fillOpacity="0.08" />
            <line
              x1="0"
              y1="10"
              x2="320"
              y2="10"
              stroke="#242D40"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1="34"
              x2="320"
              y2="34"
              stroke="#242D40"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <path d={glucosePath} fill="none" stroke="#10B981" strokeWidth="1.8" />
            {glucosePoints.map((pt, idx) => (
              <rect
                key={idx}
                x={Math.max(0, pt.x - 13)}
                y={0}
                width={26}
                height={48}
                fill="transparent"
                onMouseEnter={() => setHoveredGlucoseIdx(idx)}
                onClick={() => setHoveredGlucoseIdx(idx)}
              />
            ))}
            <circle cx={activeGlucose.x} cy={activeGlucose.y} r="3" fill="#10B981" />
          </svg>
        </div>

        {/* 3-Column Bioenergetic Strip */}
        <div className="grid grid-cols-3 gap-gutter-sm">
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.command.vo2Max}
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {profile.metabolic.vo2Max}
            </span>
            <span className="font-mono text-mono-sm text-success tabular-nums">
              {profile.metabolic.vo2Delta}
            </span>
          </div>
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.command.expenditure}
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {profile.metabolic.expenditure}
            </span>
            <span className="font-mono text-mono-sm text-warning tabular-nums">
              {profile.metabolic.strain}
            </span>
          </div>
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.command.hydration}
            </span>
            <span className="font-mono text-mono-md text-primary tabular-nums">
              {profile.metabolic.hydration}
            </span>
            <span
              className={`font-mono text-mono-sm ${
                profile.id === 'ev' ? 'text-success' : 'text-warning'
              }`}
            >
              {profile.metabolic.hydrationLabel[lang]}
            </span>
          </div>
        </div>
      </article>

      {/* 2C. MULTI-SYSTEM BIOMARKER MATRIX */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-xs">
          <div className="flex items-center gap-gutter-xs min-w-0">
            <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
              biotech
            </span>
            <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
              {copy.command.biomarkerTitle}
            </h2>
          </div>
          <span className="font-label text-label-sm text-on-surface-variant shrink-0 whitespace-nowrap">
            {copy.command.tapDetail}
          </span>
        </header>

        <div className="flex flex-col gap-gutter-sm">
          {profile.biomarkers.map((item) => {
            const hoverBorder =
              item.tone === 'secondary'
                ? 'hover:border-secondary'
                : item.tone === 'warning'
                ? 'hover:border-warning'
                : 'hover:border-primary';

            const badgeClass =
              item.tone === 'success'
                ? 'bg-success-container text-on-success-container'
                : item.tone === 'secondary'
                ? 'bg-secondary-container text-on-secondary-container'
                : 'bg-warning-container text-on-warning-container';

            const valueClass =
              item.tone === 'secondary'
                ? 'text-secondary'
                : item.tone === 'warning'
                ? 'text-warning'
                : 'text-on-surface';

            const barFill =
              item.id === 'spo2'
                ? 'bg-primary'
                : item.tone === 'warning'
                ? 'bg-warning'
                : 'bg-success';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectBiomarker(item)}
                className={`w-full text-left bg-surface-container-high border border-outline-variant ${hoverBorder} rounded p-gutter-md flex flex-col gap-gutter-xs transition-colors duration-state-change cursor-pointer`}
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-title text-title-md text-on-surface">
                    {item.title[lang]}
                  </span>
                  <div className="flex items-center gap-gutter-sm shrink-0">
                    <span className={`font-mono text-mono-md tabular-nums ${valueClass}`}>
                      {item.value}
                    </span>
                    <span className={`px-gutter-xs py-gutter-xs rounded-sm font-label text-label-sm ${badgeClass}`}>
                      {item.shortStatus[lang]}
                    </span>
                  </div>
                </div>

                {item.isSleep && item.sleepSegments ? (
                  <>
                    <div className="w-full h-2 rounded-full overflow-hidden flex gap-0.5 bg-surface">
                      <div
                        className="h-full bg-secondary"
                        style={{ width: item.sleepSegments.rem }}
                        title="REM"
                      />
                      <div
                        className="h-full bg-primary"
                        style={{ width: item.sleepSegments.deep }}
                        title="Deep"
                      />
                      <div
                        className="h-full bg-on-surface-variant opacity-50"
                        style={{ width: item.sleepSegments.light }}
                        title="Light"
                      />
                      <div
                        className="h-full bg-warning"
                        style={{ width: item.sleepSegments.awake }}
                        title="Awake"
                      />
                    </div>
                    <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      <span>{item.subLabel[lang]}</span>
                      <span>{item.sleepSegments.eff}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between gap-gutter-md">
                    <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barFill}`}
                        style={{ width: `${item.barPercent}%` }}
                      />
                    </div>
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {item.subLabel[lang]}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </article>

      {/* 3. ANOMALY DETECTION & DIFFERENTIAL RISK ENGINE CARD */}
      <article className="bg-surface-container border border-error rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-error" aria-hidden="true">
              radar
            </span>
            <h2 className="font-title text-title-md text-on-surface">
              {copy.command.riskTitle}
            </h2>
          </div>
          <span className="px-gutter-sm py-gutter-xs rounded-sm bg-error-container text-on-error-container font-mono text-mono-sm tabular-nums">
            {profile.riskEngine.confidence}
          </span>
        </header>

        <p className="font-body text-body-md text-on-surface">
          {profile.riskEngine.summary[lang]}
        </p>

        {/* Contributing Factors + Mini Radar Breakdown */}
        <div className="grid grid-cols-5 gap-gutter-md items-center bg-surface border border-outline-variant rounded p-gutter-md">
          <div className="col-span-3 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              {copy.command.contributing}
            </span>
            {profile.riskEngine.factors.map((f) => {
              const colorClass =
                f.tone === 'error'
                  ? 'text-error'
                  : f.tone === 'warning'
                  ? 'text-warning'
                  : 'text-success';
              return (
                <div
                  key={f.label.en}
                  className="flex items-center justify-between font-mono text-mono-sm"
                >
                  <span className="text-on-surface-variant">{f.label[lang]}</span>
                  <span className={`tabular-nums ${colorClass}`}>{f.value}</span>
                </div>
              );
            })}
          </div>
          <div className="col-span-2 flex justify-center">
            <svg viewBox="0 0 100 100" className="w-24 h-24" aria-label="5-axis physiological risk radar">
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
                points={profile.riskEngine.radarPoints}
                fill="#FF4D6D"
                fillOpacity="0.22"
                stroke="#FF4D6D"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>

        <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-primary uppercase">
              {copy.command.suggestedCheck}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {profile.riskEngine.followUp[lang]}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onStartSuggestedCheck();
              onSwitchTab('scans');
            }}
            className="shrink-0 whitespace-nowrap px-gutter-md py-gutter-xs rounded bg-primary-container text-on-primary-container border border-primary font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
          >
            {copy.command.startCheck}
          </button>
        </footer>
      </article>

      <p className="font-body text-body-sm text-on-surface-variant text-center px-gutter-md">
        {copy.disclaimer}
      </p>
    </section>
  );
};
