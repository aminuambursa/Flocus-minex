import React from 'react';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { useApp } from '../context/AppContext';

const RADIUS = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatMs(ms) {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

function formatElapsed(ms) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

const phaseLabels = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const typeLabels = {
  pomodoro: 'Pomodoro',
  countdown: 'Countdown',
  stopwatch: 'Stopwatch',
};

export default function Timer({ size = 'large' }) {
  const {
    theme,
    timerType,
    timerStatus,
    pomodoroPhase,
    pomodoroCount,
    remaining,
    elapsed,
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    countdownDuration,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    skipPhase,
    setTimerType,
  } = useApp();

  const maxDuration =
    timerType === 'countdown'
      ? countdownDuration * 60000
      : timerType === 'pomodoro'
      ? pomodoroPhase === 'focus'
        ? focusDuration * 60000
        : pomodoroPhase === 'shortBreak'
        ? shortBreakDuration * 60000
        : longBreakDuration * 60000
      : null;

  const progress =
    timerType === 'stopwatch'
      ? 0
      : maxDuration
      ? 1 - remaining / maxDuration
      : 0;

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  const isSmall = size === 'small';
  const svgSize = isSmall ? 140 : 220;
  const r = isSmall ? 56 : RADIUS;
  const circ = 2 * Math.PI * r;
  const dashOffsetScaled = circ * (1 - progress);
  const fontSize = isSmall ? 20 : 32;
  const subFontSize = isSmall ? 9 : 11;

  const displayText =
    timerType === 'stopwatch' ? formatElapsed(elapsed) : formatMs(remaining);

  const phaseLabel =
    timerType === 'pomodoro'
      ? phaseLabels[pomodoroPhase]
      : typeLabels[timerType];

  const btnStyle = {
    background: theme.surface,
    border: `1px solid ${theme.border}`,
    color: theme.text,
  };

  const primaryBtnStyle = {
    background: theme.accent + '22',
    border: `1px solid ${theme.accent}66`,
    color: theme.accent,
  };

  return (
    <div className="flex flex-col items-center gap-4 animate-slide-up">
      {/* Timer type switcher */}
      {!isSmall && (
        <div
          className="flex rounded-full p-0.5 gap-0.5"
          style={{ background: theme.surface, border: `1px solid ${theme.border}` }}
        >
          {['pomodoro', 'countdown', 'stopwatch'].map(t => (
            <button
              key={t}
              onClick={() => setTimerType(t)}
              className="px-4 py-1.5 rounded-full text-xs font-medium capitalize transition-all duration-200"
              style={{
                background: timerType === t ? theme.accent + '33' : 'transparent',
                color: timerType === t ? theme.accent : theme.subtext,
              }}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {/* SVG Ring */}
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg
          viewBox={`0 0 ${svgSize} ${svgSize}`}
          width={svgSize}
          height={svgSize}
        >
          {/* Track */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={r}
            fill="none"
            stroke={theme.border}
            strokeWidth={isSmall ? 5 : 7}
          />
          {/* Progress */}
          {timerType !== 'stopwatch' && (
            <circle
              cx={svgSize / 2}
              cy={svgSize / 2}
              r={r}
              fill="none"
              stroke={theme.accent}
              strokeWidth={isSmall ? 5 : 7}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffsetScaled}
              className="timer-ring-progress"
            />
          )}
          {/* Time */}
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={theme.text}
            fontSize={fontSize}
            fontWeight="700"
            fontFamily="Inter, system-ui, sans-serif"
            dy={subFontSize * 0.7}
          >
            {displayText}
          </text>
          {/* Phase label */}
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={theme.subtext}
            fontSize={subFontSize}
            fontFamily="Inter, system-ui, sans-serif"
            dy={fontSize * 0.85}
          >
            {phaseLabel}
          </text>
        </svg>

        {/* Pomodoro count dots */}
        {timerType === 'pomodoro' && !isSmall && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{
                  background:
                    i < pomodoroCount % 4 ? theme.accent : theme.border,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {/* Reset */}
        <button
          onClick={resetTimer}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95"
          style={btnStyle}
          title="Reset"
        >
          <RotateCcw size={16} />
        </button>

        {/* Play / Pause */}
        <button
          onClick={
            timerStatus === 'idle'
              ? startTimer
              : timerStatus === 'running'
              ? pauseTimer
              : resumeTimer
          }
          className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 font-semibold"
          style={primaryBtnStyle}
          title={timerStatus === 'running' ? 'Pause' : 'Start'}
        >
          {timerStatus === 'running' ? <Pause size={22} /> : <Play size={22} className="ml-0.5" />}
        </button>

        {/* Skip (pomodoro only) */}
        {timerType === 'pomodoro' && (
          <button
            onClick={skipPhase}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95"
            style={btnStyle}
            title="Skip phase"
          >
            <SkipForward size={16} />
          </button>
        )}
        {timerType !== 'pomodoro' && <div className="w-10 h-10" />}
      </div>
    </div>
  );
}
