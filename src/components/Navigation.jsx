import React from 'react';
import {
  Home,
  Timer,
  Moon,
  CheckSquare,
  BarChart2,
  Volume2,
  Settings,
  Palette,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const modeItems = [
  { id: 'home', icon: Home, label: 'Home' },
  { id: 'focus', icon: Timer, label: 'Focus' },
  { id: 'ambient', icon: Moon, label: 'Ambient' },
];

const panelItems = [
  { id: 'Todo', icon: CheckSquare, label: 'Tasks' },
  { id: 'Stats', icon: BarChart2, label: 'Stats' },
  { id: 'SoundMixer', icon: Volume2, label: 'Sounds' },
  { id: 'Themes', icon: Palette, label: 'Themes' },
  { id: 'Settings', icon: Settings, label: 'Settings' },
];

export default function Navigation() {
  const {
    mode,
    theme,
    dispatch,
    showTodo,
    showStats,
    showSoundMixer,
    showThemes,
    showSettings,
    timerStatus,
    remaining,
  } = useApp();

  const openPanels = { showTodo, showStats, showSoundMixer, showThemes, showSettings };

  function formatTimerMini(ms) {
    const total = Math.ceil(ms / 1000);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 glass"
      style={{
        background: theme.navBg,
        borderTop: `1px solid ${theme.border}`,
      }}
    >
      <div className="flex items-center justify-between px-4 py-2 max-w-2xl mx-auto">
        {/* Mode buttons */}
        <div className="flex items-center gap-1">
          {modeItems.map(item => {
            const active = mode === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => dispatch({ type: 'SET_MODE', payload: item.id })}
                className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200"
                style={{
                  background: active ? theme.surface : 'transparent',
                  color: active ? theme.accent : theme.subtext,
                  border: active ? `1px solid ${theme.border}` : '1px solid transparent',
                }}
                title={item.label}
              >
                <Icon size={18} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Timer mini display (shown when running) */}
        {timerStatus === 'running' && (
          <div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
            style={{
              background: theme.surface,
              border: `1px solid ${theme.border}`,
              color: theme.accent,
            }}
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: theme.accent }} />
            {formatTimerMini(remaining)}
          </div>
        )}

        {/* Panel buttons */}
        <div className="flex items-center gap-1">
          {panelItems.map(item => {
            const active = openPanels[`show${item.id}`];
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => dispatch({ type: 'TOGGLE_PANEL', payload: item.id })}
                className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl transition-all duration-200"
                style={{
                  background: active ? theme.surface : 'transparent',
                  color: active ? theme.accent : theme.subtext,
                  border: active ? `1px solid ${theme.border}` : '1px solid transparent',
                }}
                title={item.label}
              >
                <Icon size={18} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
