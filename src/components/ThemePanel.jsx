import React from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { themes } from '../data/themes';

export default function ThemePanel() {
  const { theme, themeId, dispatch } = useApp();

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest opacity-40" style={{ color: theme.text }}>
        Choose a Theme
      </p>
      <div className="grid grid-cols-2 gap-2">
        {themes.map(t => {
          const active = t.id === themeId;
          return (
            <button
              key={t.id}
              onClick={() => dispatch({ type: 'SET_THEME', payload: t.id })}
              className="relative flex flex-col overflow-hidden rounded-xl transition-all duration-200 hover:scale-[1.03] active:scale-95"
              style={{
                border: `2px solid ${active ? theme.accent : 'transparent'}`,
              }}
            >
              {/* Preview gradient */}
              <div
                className="h-16 w-full"
                style={{ background: t.gradient }}
              />
              {/* Name */}
              <div
                className="py-2 px-2.5 text-xs font-medium text-left"
                style={{
                  background: t.surface,
                  backdropFilter: 'blur(8px)',
                  color: t.text,
                  borderTop: `1px solid ${t.border}`,
                }}
              >
                {t.name}
              </div>
              {/* Active check */}
              {active && (
                <div
                  className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: theme.accent }}
                >
                  <Check size={11} className="text-white" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
