import React, { useState, useRef, useEffect } from 'react';
import {
  Lang,
  PROFILES,
  ProfileTelemetry,
  TabId,
  UI_COPY,
} from '../data/telemetryData';

interface TelemetryHeaderProps {
  profile: ProfileTelemetry;
  activeTab: TabId;
  lang: Lang;
  calibrationLocked: boolean;
  onSelectProfile: (id: 'ev' | 'mc') => void;
  onToggleLang: (lang: Lang) => void;
  onOpenScan: () => void;
  onSwitchTab: (tab: TabId) => void;
}

export const TelemetryHeader: React.FC<TelemetryHeaderProps> = ({
  profile,
  activeTab,
  lang,
  calibrationLocked,
  onSelectProfile,
  onToggleLang,
  onOpenScan,
  onSwitchTab,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const copy = UI_COPY[lang];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const circumference = 2 * Math.PI * 23; // ~144.5
  const dashOffset = circumference * (1 - profile.readinessScore / 100);
  const ringStroke = profile.readinessTone === 'success' ? '#00E5FF' : '#F59E0B';

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant px-page-margin pt-gutter-md pb-gutter-md flex flex-col gap-gutter-md">
      {/* Row 1: Profile Switcher + Calibration + Quick Scan */}
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline-variant hover:border-primary transition-colors duration-state-change cursor-pointer"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-mono text-mono-sm flex items-center justify-center border border-primary shrink-0">
              {profile.initials}
            </span>
            <div className="text-left">
              <div className="font-title text-title-md text-on-surface leading-none whitespace-nowrap">
                {profile.name[lang]}
              </div>
              <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap mt-0.5">
                {profile.idTag[lang]}
              </div>
            </div>
            <span
              className="material-symbols-outlined text-title-md text-on-surface-variant"
              aria-hidden="true"
            >
              expand_more
            </span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute left-0 mt-gutter-xs w-60 bg-surface-container-high border border-outline-variant rounded-md p-gutter-xs z-50 dock-shadow"
            >
              {(['ev', 'mc'] as const).map((pid) => {
                const item = PROFILES[pid];
                const isSelected = item.id === profile.id;
                return (
                  <button
                    key={pid}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectProfile(pid);
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-gutter-sm py-gutter-sm rounded hover:bg-surface-container text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-surface-container/80' : ''
                    }`}
                  >
                    <div>
                      <div className="font-title text-title-md text-on-surface">
                        {item.name[lang]}
                      </div>
                      <div className="font-mono text-mono-sm text-on-surface-variant">
                        {item.id.toUpperCase() === 'EV' ? 'ID-049' : 'ID-118'} ·{' '}
                        {item.cohortLabel[lang]}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        item.readinessTone === 'success'
                          ? 'text-primary'
                          : 'text-warning'
                      }`}
                    >
                      {item.readinessScore}
                    </span>
                  </button>
                );
              })}

              <div className="my-gutter-xs border-t border-outline-variant" />

              <div className="flex items-center justify-between px-gutter-sm py-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  {lang === 'en' ? 'LANGUAGE' : '語言切換'}
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 rounded bg-surface border border-outline-variant">
                  <button
                    type="button"
                    onClick={() => onToggleLang('en')}
                    className={`px-2 py-0.5 rounded-sm font-mono text-mono-sm transition-colors cursor-pointer ${
                      lang === 'en'
                        ? 'bg-primary-container text-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLang('zh')}
                    className={`px-2 py-0.5 rounded-sm font-mono text-mono-sm transition-colors cursor-pointer ${
                      lang === 'zh'
                        ? 'bg-primary-container text-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    繁中
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onSwitchTab('devices')}
            role="status"
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm border font-mono text-mono-sm tabular-nums cursor-pointer transition-colors ${
              calibrationLocked
                ? 'bg-success-container text-on-success-container border-success'
                : 'bg-primary-container text-on-primary-container border-primary'
            }`}
          >
            <span>
              {calibrationLocked ? '99.8%' : profile.calibrationPct} {copy.calBadge}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenScan}
            className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary font-label text-label-md hover:opacity-90 active:scale-95 transition-opacity duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              ecg_heart
            </span>
            <span>{copy.scanBtn}</span>
          </button>
        </div>
      </div>

      {/* Row 2: Live Sensor Sync Strip */}
      <div className="grid grid-cols-4 gap-gutter-xs">
        {copy.sensors.map((label, idx) => {
          const dotColor =
            idx === 0 || idx === 1
              ? 'bg-success'
              : idx === 2
              ? 'bg-primary'
              : 'bg-secondary';
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSwitchTab('devices')}
              className="flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-surface-container border border-outline-variant hover:border-primary/60 transition-colors cursor-pointer text-left"
            >
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
              <span className="font-mono text-mono-sm text-on-surface truncate">
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Readiness Composite Score Banner (Command Center only, matching Stitch shell parity) */}
      {activeTab === 'command' && (
        <div className="flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md p-gutter-md telemetry-card-glow">
          <div className="flex items-center gap-gutter-md">
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90" aria-hidden="true">
                <circle
                  cx="28"
                  cy="28"
                  r="23"
                  fill="none"
                  stroke="#242D40"
                  strokeWidth="4.5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="23"
                  fill="none"
                  stroke={ringStroke}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference.toFixed(1)}
                  strokeDashoffset={dashOffset.toFixed(1)}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute font-mono text-mono-lg text-on-surface tabular-nums">
                {profile.readinessScore}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <div className="flex items-center gap-gutter-xs">
                <span className="font-title text-title-md text-on-surface whitespace-nowrap">
                  {copy.readiness}
                </span>
                <span
                  role="status"
                  className={`shrink-0 inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${
                    profile.readinessTone === 'success'
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-warning-container text-on-warning-container'
                  }`}
                >
                  {profile.readinessStatus[lang]}
                </span>
              </div>
              <p
                className={`font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                  profile.readinessTone === 'success' ? 'text-success' : 'text-warning'
                }`}
              >
                {profile.readinessDelta} {copy.vs7d} ({profile.readiness7DMean})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTab('diagnostics')}
            className="shrink-0 whitespace-nowrap px-gutter-sm py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-primary font-label text-label-sm hover:border-primary transition-colors duration-state-change cursor-pointer"
          >
            {copy.drillDown}
          </button>
        </div>
      )}
    </header>
  );
};
