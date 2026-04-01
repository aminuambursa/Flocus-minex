import React from 'react';
import Clock from '../Clock';
import Quote from '../Quote';
import { useApp } from '../../context/AppContext';

export default function HomeMode() {
  const { theme, clearMode } = useApp();

  return (
    <div className="relative flex flex-col items-center justify-center h-full w-full animate-fade-in">
      {/* Quote — top right */}
      {!clearMode && (
        <div className="absolute top-6 right-6">
          <Quote />
        </div>
      )}

      {/* Active sounds indicator — top left */}
      <ActiveSoundsIndicator />

      {/* Center content */}
      <div className="flex flex-col items-center gap-6">
        <Clock />
      </div>
    </div>
  );
}

function ActiveSoundsIndicator() {
  const { activeSounds, theme, clearMode, dispatch } = useApp();
  const active = Object.keys(activeSounds);
  if (active.length === 0 || clearMode) return null;

  return (
    <div className="absolute top-6 left-6 flex items-center gap-2">
      <div
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
        style={{
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          color: theme.subtext,
        }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full animate-pulse"
          style={{ background: theme.accent }}
        />
        {active.length} sound{active.length > 1 ? 's' : ''} playing
      </div>
    </div>
  );
}
