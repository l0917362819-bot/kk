import { useState, useEffect, useCallback } from 'react';
import {
  BiomarkerItem,
  INITIAL_LOGS,
  Lang,
  PROFILES,
  TabId,
  VitalsLogEntry,
} from './data/telemetryData';
import { TelemetryHeader } from './components/TelemetryHeader';
import { BottomNavDock } from './components/BottomNavDock';
import { BiomarkerDrawer } from './components/BiomarkerDrawer';
import { QuickScanModal } from './components/QuickScanModal';
import { CommandCenterView } from './components/views/CommandCenterView';
import { DiagnosticDrilldownView } from './components/views/DiagnosticDrilldownView';
import { LongitudinalTrendsView } from './components/views/LongitudinalTrendsView';
import { GuidedScansView } from './components/views/GuidedScansView';
import { ConnectedDevicesView } from './components/views/ConnectedDevicesView';

const STORAGE_KEY = 'aegis_biotelemetry_state_v1';

interface PersistedState {
  profileId: 'ev' | 'mc';
  lang: Lang;
  biomarkerNotes: Record<'ev' | 'mc', Record<string, string>>;
  logs: Record<'ev' | 'mc', VitalsLogEntry[]>;
  orthostaticResults: Record<'ev' | 'mc', string>;
  calibrationLocked: Record<'ev' | 'mc', boolean>;
}

const DEFAULT_PERSISTED: PersistedState = {
  profileId: 'ev',
  lang: 'en',
  biomarkerNotes: { ev: {}, mc: {} },
  logs: INITIAL_LOGS,
  orthostaticResults: { ev: '', mc: '' },
  calibrationLocked: { ev: false, mc: false },
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      profileId: parsed.profileId === 'mc' ? 'mc' : 'ev',
      lang: parsed.lang === 'zh' ? 'zh' : 'en',
      biomarkerNotes: parsed.biomarkerNotes || DEFAULT_PERSISTED.biomarkerNotes,
      logs: parsed.logs || DEFAULT_PERSISTED.logs,
      orthostaticResults:
        parsed.orthostaticResults || DEFAULT_PERSISTED.orthostaticResults,
      calibrationLocked:
        parsed.calibrationLocked || DEFAULT_PERSISTED.calibrationLocked,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [activeTab, setActiveTab] = useState<TabId>('command');
  const [drawerBiomarker, setDrawerBiomarker] = useState<BiomarkerItem | null>(
    null
  );
  const [drilldownBiomarkerId, setDrilldownBiomarkerId] =
    useState<string>('hscrp');
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [autoStartTilt, setAutoStartTilt] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hant' : 'en';
  }, [state.lang]);

  const profile = PROFILES[state.profileId];

  const handleSwitchTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSaveBiomarkerNote = useCallback(
    (biomarkerId: string, note: string) => {
      setState((prev) => ({
        ...prev,
        biomarkerNotes: {
          ...prev.biomarkerNotes,
          [prev.profileId]: {
            ...prev.biomarkerNotes[prev.profileId],
            [biomarkerId]: note,
          },
        },
      }));
    },
    []
  );

  const handleAddLog = useCallback((entry: Omit<VitalsLogEntry, 'id'>) => {
    const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setState((prev) => ({
      ...prev,
      logs: {
        ...prev.logs,
        [prev.profileId]: [
          { ...entry, id },
          ...prev.logs[prev.profileId],
        ],
      },
    }));
  }, []);

  const handleCompleteTilt = useCallback((delta: string) => {
    setState((prev) => ({
      ...prev,
      orthostaticResults: {
        ...prev.orthostaticResults,
        [prev.profileId]: delta,
      },
    }));
  }, []);

  const handleTriggerCalibration = useCallback(() => {
    setState((prev) => ({
      ...prev,
      calibrationLocked: {
        ...prev.calibrationLocked,
        [prev.profileId]: true,
      },
    }));
  }, []);

  const handleCompleteSnapshot = useCallback(
    (summary: string) => {
      const now = new Date();
      const hhmm = now.toTimeString().slice(0, 5);
      handleAddLog({
        time: hhmm,
        text: { en: summary, zh: summary },
        status: { en: 'Verified', zh: '已驗證' },
        tone: 'primary',
      });
    },
    [handleAddLog]
  );

  const handleConsumeAutoStart = useCallback(() => {
    setAutoStartTilt(false);
  }, []);

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-surface md:border-x md:border-outline-variant/40 flex flex-col relative pb-24">
      <TelemetryHeader
        profile={profile}
        activeTab={activeTab}
        lang={state.lang}
        calibrationLocked={state.calibrationLocked[state.profileId]}
        onSelectProfile={(id) =>
          setState((prev) => ({ ...prev, profileId: id }))
        }
        onToggleLang={(lang) => setState((prev) => ({ ...prev, lang }))}
        onOpenScan={() => setScanModalOpen(true)}
        onSwitchTab={handleSwitchTab}
      />

      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {activeTab === 'command' && (
          <CommandCenterView
            profile={profile}
            lang={state.lang}
            lastOrthostaticResult={state.orthostaticResults[state.profileId]}
            onSelectBiomarker={(b) => setDrawerBiomarker(b)}
            onSwitchTab={handleSwitchTab}
            onStartSuggestedCheck={() => setAutoStartTilt(true)}
          />
        )}

        {activeTab === 'diagnostics' && (
          <DiagnosticDrilldownView
            profile={profile}
            lang={state.lang}
            selectedBiomarkerId={drilldownBiomarkerId}
            biomarkerNotes={state.biomarkerNotes[state.profileId]}
            onSelectBiomarkerId={setDrilldownBiomarkerId}
            onSaveBiomarkerNote={handleSaveBiomarkerNote}
          />
        )}

        {activeTab === 'trends' && (
          <LongitudinalTrendsView profile={profile} lang={state.lang} />
        )}

        {activeTab === 'scans' && (
          <GuidedScansView
            profile={profile}
            lang={state.lang}
            logs={state.logs[state.profileId]}
            autoStartTilt={autoStartTilt}
            lastOrthostaticResult={state.orthostaticResults[state.profileId]}
            onConsumeAutoStart={handleConsumeAutoStart}
            onAddLog={handleAddLog}
            onCompleteTilt={handleCompleteTilt}
          />
        )}

        {activeTab === 'devices' && (
          <ConnectedDevicesView
            profile={profile}
            lang={state.lang}
            calibrationLocked={state.calibrationLocked[state.profileId]}
            onTriggerCalibration={handleTriggerCalibration}
          />
        )}
      </main>

      <BottomNavDock
        activeTab={activeTab}
        lang={state.lang}
        onSwitchTab={handleSwitchTab}
      />

      <BiomarkerDrawer
        biomarker={drawerBiomarker}
        lang={state.lang}
        savedNote={
          drawerBiomarker
            ? state.biomarkerNotes[state.profileId][drawerBiomarker.id]
            : undefined
        }
        onClose={() => setDrawerBiomarker(null)}
        onSaveNote={handleSaveBiomarkerNote}
        onOpenDrilldown={(id) => {
          setDrilldownBiomarkerId(id);
          handleSwitchTab('diagnostics');
        }}
      />

      <QuickScanModal
        open={scanModalOpen}
        lang={state.lang}
        onClose={() => setScanModalOpen(false)}
        onCompleteSnapshot={handleCompleteSnapshot}
      />
    </div>
  );
}
