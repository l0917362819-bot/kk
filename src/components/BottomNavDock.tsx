import React from 'react';
import { Lang, TabId, UI_COPY } from '../data/telemetryData';

interface BottomNavDockProps {
  activeTab: TabId;
  lang: Lang;
  onSwitchTab: (tab: TabId) => void;
}

const NAV_ITEMS: Array<{ id: TabId; icon: string }> = [
  { id: 'command', icon: 'dashboard' },
  { id: 'diagnostics', icon: 'monitoring' },
  { id: 'trends', icon: 'analytics' },
  { id: 'scans', icon: 'ecg_heart' },
  { id: 'devices', icon: 'sensors' },
];

export const BottomNavDock: React.FC<BottomNavDockProps> = ({
  activeTab,
  lang,
  onSwitchTab,
}) => {
  const copy = UI_COPY[lang];

  return (
    <nav
      aria-label={lang === 'en' ? 'Primary destinations' : '主要導覽'}
      className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-40 bg-surface-container-high border border-outline-variant rounded-full px-gutter-sm py-gutter-xs dock-shadow"
    >
      <ul className="grid grid-cols-5 items-center">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSwitchTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex flex-col items-center gap-0.5 py-gutter-xs rounded-full transition-colors duration-state-change cursor-pointer ${
                  isActive
                    ? 'bg-primary-container text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="font-label text-label-sm whitespace-nowrap">
                  {copy.nav[item.id]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
