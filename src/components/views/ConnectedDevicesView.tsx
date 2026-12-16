import React, { useState } from 'react';
import {
  BaselineWindow,
  Lang,
  ProfileTelemetry,
  UI_COPY,
} from '../../data/telemetryData';

interface ConnectedDevicesViewProps {
  profile: ProfileTelemetry;
  lang: Lang;
  calibrationLocked: boolean;
  onTriggerCalibration: () => void;
}

const WINDOWS: BaselineWindow[] = ['7D', '14D', '30D', '90D'];

export const ConnectedDevicesView: React.FC<ConnectedDevicesViewProps> = ({
  profile,
  lang,
  calibrationLocked,
  onTriggerCalibration,
}) => {
  const copy = UI_COPY[lang];
  const [baselineWindow, setBaselineWindow] = useState<BaselineWindow>('14D');
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [expandedDeviceId, setExpandedDeviceId] = useState<string | null>(null);

  const baseline = profile.baselines[baselineWindow];

  const handleCalibrate = () => {
    if (isCalibrating) return;
    setIsCalibrating(true);
    setTimeout(() => {
      onTriggerCalibration();
      setIsCalibrating(false);
    }, 650);
  };

  return (
    <section className="flex flex-col gap-gutter-md" aria-label={copy.devices.title}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <h1 className="font-headline text-headline-md text-on-surface whitespace-nowrap">
          {copy.devices.title}
        </h1>
        <span className="px-gutter-sm py-gutter-xs rounded-sm bg-success-container text-on-success-container font-mono text-mono-sm shrink-0 whitespace-nowrap">
          {copy.devices.onlineBadge}
        </span>
      </div>

      {/* SIGNAL INTEGRITY & CALIBRATION SUMMARY */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              tune
            </span>
            <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
              {copy.devices.integrityTitle}
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-success tabular-nums shrink-0 whitespace-nowrap">
            {calibrationLocked ? copy.devices.driftLocked : copy.devices.driftDefault}
          </span>
        </header>

        <div className="grid grid-cols-3 gap-gutter-sm">
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.devices.composite}
            </span>
            <span className="font-mono text-mono-md text-primary tabular-nums">
              {calibrationLocked ? '99.8%' : profile.calibrationPct}
            </span>
            <span className="font-mono text-mono-sm text-success">
              {copy.devices.locked}
            </span>
          </div>
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.devices.artifactRej}
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {calibrationLocked ? '0.1%' : '0.3%'}
            </span>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {copy.devices.mean24h}
            </span>
          </div>
          <div className="bg-surface-container-high border border-outline-variant rounded p-gutter-sm flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.devices.lastSync}
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {calibrationLocked ? copy.devices.syncNow : copy.devices.syncAgo}
            </span>
            <span className="font-mono text-mono-sm text-primary">BLE 5.3</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCalibrate}
          disabled={isCalibrating}
          className="w-full py-gutter-sm rounded bg-primary-container text-on-primary-container border border-primary font-label text-label-md hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer disabled:opacity-70"
        >
          {isCalibrating ? copy.devices.calibratingBtn : copy.devices.calibrateBtn}
        </button>
      </article>

      {/* CONNECTED HARDWARE MATRIX */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              sensors
            </span>
            <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
              {copy.devices.hardwareTitle}
            </h2>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
            {copy.devices.busTag}
          </span>
        </header>

        <div className="flex flex-col gap-gutter-sm">
          {profile.devices.map((dev) => {
            const dotClass =
              dev.statusColor === 'success'
                ? 'bg-success'
                : dev.statusColor === 'primary'
                ? 'bg-primary'
                : 'bg-secondary';
            const metricClass =
              dev.statusColor === 'success'
                ? 'text-success'
                : dev.statusColor === 'primary'
                ? 'text-primary'
                : 'text-secondary';
            const isExpanded = expandedDeviceId === dev.id;

            return (
              <button
                key={dev.id}
                type="button"
                onClick={() =>
                  setExpandedDeviceId(isExpanded ? null : dev.id)
                }
                className="w-full text-left bg-surface-container-high border border-outline-variant hover:border-primary/60 rounded p-gutter-md flex flex-col gap-gutter-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-xs">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
                    <span className="font-title text-title-md text-on-surface">
                      {dev.name}
                    </span>
                  </div>
                  <span className={`font-mono text-mono-sm tabular-nums shrink-0 ${metricClass}`}>
                    {dev.primaryMetric}
                  </span>
                </div>
                <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  <span>{dev.specs}</span>
                  <span>{dev.secondaryTag}</span>
                </div>
                {isExpanded && (
                  <div className="mt-gutter-xs pt-gutter-xs border-t border-outline-variant flex items-center justify-between font-mono text-mono-sm text-on-surface-variant">
                    <span>{dev.firmware}</span>
                    <span className="text-primary">Packet Loss: {dev.packetLoss}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </article>

      {/* ROLLING PHYSIOLOGICAL BASELINES */}
      <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md telemetry-card-glow">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">
              ssid_chart
            </span>
            <h2 className="font-title text-title-md text-on-surface whitespace-nowrap">
              {copy.devices.baselinesTitle}
            </h2>
          </div>
          <div
            role="tablist"
            aria-label="Baseline window"
            className="inline-flex items-center gap-gutter-xs p-0.5 rounded bg-surface border border-outline-variant"
          >
            {WINDOWS.map((win) => {
              const active = baselineWindow === win;
              return (
                <button
                  key={win}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBaselineWindow(win)}
                  className={`px-gutter-xs py-0.5 rounded-sm font-mono text-mono-sm transition-colors cursor-pointer ${
                    active
                      ? 'bg-surface-container-high text-primary border border-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {win}
                </button>
              );
            })}
          </div>
        </header>

        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between py-gutter-xs border-b border-outline-variant">
            <span className="font-body text-body-md text-on-surface">
              {copy.devices.rhrLabel}
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {baseline.rhr}
            </span>
          </div>
          <div className="flex items-center justify-between py-gutter-xs border-b border-outline-variant">
            <span className="font-body text-body-md text-on-surface">
              {copy.devices.hrvLabel}
            </span>
            <span className="font-mono text-mono-md text-primary tabular-nums">
              {baseline.hrv}
            </span>
          </div>
          <div className="flex items-center justify-between py-gutter-xs border-b border-outline-variant">
            <span className="font-body text-body-md text-on-surface">
              {copy.devices.spo2Label}
            </span>
            <span className="font-mono text-mono-md text-success tabular-nums">
              {baseline.spo2}
            </span>
          </div>
          <div className="flex items-center justify-between py-gutter-xs border-b border-outline-variant">
            <span className="font-body text-body-md text-on-surface">
              {copy.devices.glucoseLabel}
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {baseline.glucose}
            </span>
          </div>
          <div className="flex items-center justify-between py-gutter-xs">
            <span className="font-body text-body-md text-on-surface">
              {copy.devices.tempLabel}
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {baseline.temp}
            </span>
          </div>
        </div>
      </article>

      <p className="font-body text-body-sm text-on-surface-variant text-center px-gutter-md">
        {copy.disclaimer}
      </p>
    </section>
  );
};
