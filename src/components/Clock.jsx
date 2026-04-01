import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

function pad(n) {
  return String(n).padStart(2, '0');
}

function getGreeting(name, hour) {
  let base;
  if (hour >= 5 && hour < 12) base = 'Good morning';
  else if (hour >= 12 && hour < 17) base = 'Good afternoon';
  else if (hour >= 17 && hour < 21) base = 'Good evening';
  else base = 'Good night';

  return name ? `${base}, ${name}!` : `${base}!`;
}

const motivators = [
  'Make today count.',
  "Let's do great things.",
  'Your focus shapes your future.',
  'One session at a time.',
  'Deep work begins now.',
  "You've got this.",
  'Flow state incoming.',
];

function getMotivator() {
  const d = new Date();
  return motivators[d.getDate() % motivators.length];
}

export default function Clock({ compact = false }) {
  const { theme, userName } = useApp();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const h = now.getHours();
  const m = pad(now.getMinutes());
  const s = pad(now.getSeconds());
  const hour12 = h % 12 || 12;
  const ampm = h >= 12 ? 'PM' : 'AM';

  if (compact) {
    return (
      <div className="flex items-center gap-1" style={{ color: theme.text }}>
        <span className="text-sm font-semibold opacity-80">
          {hour12}:{m} {ampm}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 animate-slide-up">
      {/* Greeting */}
      <p
        className="text-base font-medium tracking-wide"
        style={{ color: theme.subtext }}
      >
        {getGreeting(userName, h)}
      </p>

      {/* Clock */}
      <div
        className="flex items-end gap-1 leading-none"
        style={{ color: theme.text }}
      >
        <span className="text-8xl font-bold tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {pad(hour12)}:{m}
        </span>
        <div className="flex flex-col items-start mb-2 gap-0.5">
          <span className="text-xl font-semibold opacity-60">{ampm}</span>
          <span className="text-xl font-light opacity-40">{s}</span>
        </div>
      </div>

      {/* Motivator */}
      <p
        className="text-sm font-light tracking-widest uppercase mt-1"
        style={{ color: theme.subtext }}
      >
        {getMotivator()}
      </p>
    </div>
  );
}
