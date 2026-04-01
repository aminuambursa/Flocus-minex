import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useAudio } from '../hooks/useAudio';
import { sounds } from '../data/sounds';

export default function SoundMixer() {
  const { theme, activeSounds, dispatch } = useApp();
  const audio = useAudio();
  const initializedRef = useRef(new Set());

  // Sync audio engine with activeSounds state
  useEffect(() => {
    const active = new Set(Object.keys(activeSounds));

    // Start new sounds
    active.forEach(id => {
      const config = sounds.find(s => s.id === id);
      if (!config) return;
      const vol = activeSounds[id];
      if (!initializedRef.current.has(id)) {
        audio.activate(id, config, vol);
        initializedRef.current.add(id);
      } else {
        audio.setVolume(id, vol, config);
      }
    });

    // Stop removed sounds
    initializedRef.current.forEach(id => {
      if (!active.has(id)) {
        audio.deactivate(id);
        initializedRef.current.delete(id);
      }
    });
  }, [activeSounds]);

  // Cleanup on unmount
  useEffect(() => () => audio.deactivateAll(), []);

  function toggleSound(id) {
    if (activeSounds[id] != null) {
      dispatch({ type: 'SET_SOUND', payload: { id, volume: 0 } });
    } else {
      dispatch({ type: 'SET_SOUND', payload: { id, volume: 0.6 } });
    }
  }

  function setVolume(id, vol) {
    dispatch({ type: 'SET_SOUND', payload: { id, volume: vol } });
  }

  const activeCount = Object.keys(activeSounds).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase font-semibold tracking-widest opacity-50" style={{ color: theme.text }}>
          Ambient Sounds
        </p>
        {activeCount > 0 && (
          <button
            onClick={() => {
              sounds.forEach(s => dispatch({ type: 'SET_SOUND', payload: { id: s.id, volume: 0 } }));
            }}
            className="text-xs opacity-50 hover:opacity-80 transition-opacity"
            style={{ color: theme.text }}
          >
            Stop all
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {sounds.map(sound => {
          const vol = activeSounds[sound.id];
          const isActive = vol != null && vol > 0;

          return (
            <div
              key={sound.id}
              className="flex flex-col gap-2 p-3 rounded-xl transition-all duration-200"
              style={{
                background: isActive ? theme.accent + '18' : theme.surface,
                border: `1px solid ${isActive ? theme.accent + '55' : theme.border}`,
              }}
            >
              {/* Toggle button */}
              <button
                onClick={() => toggleSound(sound.id)}
                className="flex items-center gap-2 w-full text-left"
              >
                <span className="text-xl">{sound.emoji}</span>
                <span
                  className="text-sm font-medium"
                  style={{ color: isActive ? theme.accent : theme.text }}
                >
                  {sound.name}
                </span>
                {isActive && (
                  <span
                    className="ml-auto w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ background: theme.accent }}
                  />
                )}
              </button>

              {/* Volume slider (shown when active) */}
              {isActive && (
                <input
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={vol}
                  onChange={e => setVolume(sound.id, parseFloat(e.target.value))}
                  className="w-full"
                  style={{ accentColor: theme.accent }}
                />
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-center opacity-30 mt-1" style={{ color: theme.text }}>
        You can layer multiple sounds
      </p>
    </div>
  );
}
