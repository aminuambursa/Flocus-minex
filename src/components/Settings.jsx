import React from 'react';
import { useApp } from '../context/AppContext';

function NumInput({ label, value, onChange, min = 1, max = 120, suffix = 'min' }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm" style={{ color: 'inherit' }}>{label}</span>
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          onChange={e => {
            const v = parseInt(e.target.value, 10);
            if (!isNaN(v) && v >= min && v <= max) onChange(v);
          }}
          className="w-14 text-center text-sm py-1 rounded-lg outline-none bg-transparent"
          style={{ border: '1px solid rgba(255,255,255,0.2)', color: 'inherit' }}
        />
        <span className="text-xs opacity-50">{suffix}</span>
      </div>
    </div>
  );
}

function Toggle({ label, description, value, onChange }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex flex-col">
        <span className="text-sm">{label}</span>
        {description && <span className="text-xs opacity-50 mt-0.5">{description}</span>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className="shrink-0 w-10 h-6 rounded-full relative transition-all duration-200 mt-0.5"
        style={{
          background: value ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
        }}
      >
        <span
          className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200"
          style={{ left: value ? '22px' : '4px' }}
        />
      </button>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest opacity-40">
        {title}
      </p>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

export default function Settings() {
  const {
    theme,
    userName,
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    countdownDuration,
    notificationSound,
    autoStartBreak,
    clearMode,
    dispatch,
  } = useApp();

  function update(key, value) {
    dispatch({ type: 'UPDATE_SETTINGS', payload: { [key]: value } });
  }

  return (
    <div
      className="flex flex-col gap-5"
      style={{ color: theme.text }}
    >
      {/* Profile */}
      <Section title="Profile">
        <div className="flex flex-col gap-1">
          <label className="text-xs opacity-50">Your name</label>
          <input
            type="text"
            value={userName}
            onChange={e => dispatch({ type: 'SET_USERNAME', payload: e.target.value })}
            placeholder="Enter your name…"
            className="bg-transparent outline-none text-sm px-3 py-2 rounded-lg"
            style={{
              border: `1px solid ${theme.border}`,
              color: theme.text,
            }}
          />
        </div>
      </Section>

      {/* Timer */}
      <Section title="Timer">
        <NumInput
          label="Focus duration"
          value={focusDuration}
          onChange={v => update('focusDuration', v)}
        />
        <NumInput
          label="Short break"
          value={shortBreakDuration}
          onChange={v => update('shortBreakDuration', v)}
        />
        <NumInput
          label="Long break"
          value={longBreakDuration}
          onChange={v => update('longBreakDuration', v)}
        />
        <NumInput
          label="Countdown default"
          value={countdownDuration}
          onChange={v => update('countdownDuration', v)}
        />
      </Section>

      {/* Behaviour */}
      <Section title="Behaviour">
        <Toggle
          label="Notification sound"
          description="Play a chime when the timer ends"
          value={notificationSound}
          onChange={v => update('notificationSound', v)}
        />
        <Toggle
          label="Auto-start breaks"
          description="Automatically begin break timer"
          value={autoStartBreak}
          onChange={v => update('autoStartBreak', v)}
        />
        <Toggle
          label="Clear mode"
          description="Hide non-essential UI elements"
          value={clearMode}
          onChange={v => update('clearMode', v)}
        />
      </Section>

      {/* Danger zone */}
      <Section title="Data">
        <button
          onClick={() => {
            if (window.confirm('Clear all sessions and todo items? This cannot be undone.')) {
              dispatch({ type: 'UPDATE_SETTINGS', payload: { sessions: [], todos: [] } });
            }
          }}
          className="text-sm py-2 px-3 rounded-lg text-left hover:opacity-80 transition-opacity"
          style={{
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.25)',
            color: '#fca5a5',
          }}
        >
          Clear all sessions &amp; tasks
        </button>
      </Section>
    </div>
  );
}
