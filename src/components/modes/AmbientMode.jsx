import React from 'react';
import Clock from '../Clock';
import { useApp } from '../../context/AppContext';
import { sounds as soundDefs } from '../../data/sounds';

export default function AmbientMode() {
  const { theme, activeSounds, clearMode } = useApp();
  const activeSoundList = soundDefs.filter(s => activeSounds[s.id] != null);

  return (
    <div className="relative flex flex-col h-full w-full animate-fade-in">
      {/* Top-right: clock */}
      <div className="absolute top-6 right-6">
        <Clock compact />
      </div>

      {/* Active sounds — top-left */}
      {!clearMode && activeSoundList.length > 0 && (
        <div className="absolute top-6 left-6 flex flex-wrap gap-2 max-w-xs">
          {activeSoundList.map(s => (
            <div
              key={s.id}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
              style={{
                background: theme.surface,
                border: `1px solid ${theme.border}`,
                color: theme.subtext,
              }}
            >
              <span>{s.emoji}</span>
              <span>{s.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Center content — minimal */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <p
          className="text-sm font-light tracking-widest uppercase opacity-40"
          style={{ color: theme.text }}
        >
          Ambient Mode
        </p>
        {activeSoundList.length === 0 && !clearMode && (
          <p
            className="text-xs opacity-30 text-center max-w-xs"
            style={{ color: theme.text }}
          >
            Open the Sounds panel to start playing ambient audio
          </p>
        )}
        {activeSoundList.length > 0 && (
          <div className="flex gap-3">
            {activeSoundList.map(s => (
              <div
                key={s.id}
                className="text-3xl animate-pulse-slow"
                style={{ animationDelay: `${Math.random() * 1}s` }}
              >
                {s.emoji}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
