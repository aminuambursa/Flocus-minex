import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import HomeMode from './components/modes/HomeMode';
import FocusMode from './components/modes/FocusMode';
import AmbientMode from './components/modes/AmbientMode';
import TodoList from './components/TodoList';
import SoundMixer from './components/SoundMixer';
import Settings from './components/Settings';
import FocusStats from './components/FocusStats';
import ThemePanel from './components/ThemePanel';

// ─── Side panel wrapper ───────────────────────────────────────────────────────

function SidePanel({ title, children, onClose, theme }) {
  return (
    <div
      className="fixed right-0 top-0 bottom-16 z-50 w-80 flex flex-col animate-slide-right glass overflow-hidden"
      style={{
        background: theme.navBg,
        borderLeft: `1px solid ${theme.border}`,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 shrink-0"
        style={{ borderBottom: `1px solid ${theme.border}` }}
      >
        <h2 className="text-sm font-semibold" style={{ color: theme.text }}>
          {title}
        </h2>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg flex items-center justify-center hover:opacity-70 transition-opacity"
          style={{ background: theme.surface, color: theme.text }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {children}
      </div>
    </div>
  );
}

// ─── Name prompt ──────────────────────────────────────────────────────────────

function NamePrompt() {
  const { theme, userName, dispatch } = useApp();
  const [value, setValue] = useState('');

  if (userName) return null;

  function submit() {
    const name = value.trim();
    dispatch({ type: 'SET_USERNAME', payload: name || 'friend' });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
      <div
        className="flex flex-col gap-6 p-8 rounded-2xl w-80 animate-scale-in glass"
        style={{
          background: theme.navBg,
          border: `1px solid ${theme.border}`,
        }}
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold" style={{ color: theme.text }}>
            Welcome to Flocus
          </h1>
          <p className="text-sm" style={{ color: theme.subtext }}>
            Your beautiful focus dashboard.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider opacity-50" style={{ color: theme.text }}>
            What's your name?
          </label>
          <input
            autoFocus
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
            placeholder="Enter your name…"
            className="bg-transparent outline-none text-sm px-3 py-2.5 rounded-xl"
            style={{
              border: `1px solid ${theme.border}`,
              color: theme.text,
            }}
          />
        </div>

        <button
          onClick={submit}
          className="py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
          style={{ background: theme.accent + '33', color: theme.accent, border: `1px solid ${theme.accent}55` }}
        >
          Let's go →
        </button>
      </div>
    </div>
  );
}

// ─── Inner app (uses context) ─────────────────────────────────────────────────

function Inner() {
  const {
    mode,
    theme,
    dispatch,
    showTodo,
    showStats,
    showSoundMixer,
    showThemes,
    showSettings,
  } = useApp();

  const panels = [
    { key: 'Todo', title: 'Tasks', open: showTodo, component: <TodoList /> },
    { key: 'Stats', title: 'Focus Stats', open: showStats, component: <FocusStats /> },
    { key: 'SoundMixer', title: 'Ambient Sounds', open: showSoundMixer, component: <SoundMixer /> },
    { key: 'Themes', title: 'Themes', open: showThemes, component: <ThemePanel /> },
    { key: 'Settings', title: 'Settings', open: showSettings, component: <Settings /> },
  ];

  const openPanel = panels.find(p => p.open);

  function closePanel() {
    dispatch({ type: 'CLOSE_PANELS' });
  }

  return (
    <div
      className="relative w-full h-screen overflow-hidden transition-all duration-700"
      style={{ background: theme.gradient }}
    >
      {/* Subtle noise overlay for texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          backgroundSize: '200px',
        }}
      />

      {/* Mode content — leave bottom space for navigation */}
      <main
        className="absolute inset-0 bottom-16"
        onClick={openPanel ? closePanel : undefined}
      >
        {mode === 'home' && <HomeMode />}
        {mode === 'focus' && <FocusMode />}
        {mode === 'ambient' && <AmbientMode />}
      </main>

      {/* Side panel */}
      {openPanel && (
        <SidePanel
          title={openPanel.title}
          onClose={closePanel}
          theme={theme}
        >
          {openPanel.component}
        </SidePanel>
      )}

      {/* Navigation */}
      <Navigation />

      {/* Name prompt (first visit) */}
      <NamePrompt />
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  );
}
