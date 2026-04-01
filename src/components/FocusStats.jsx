import React from 'react';
import { Flame, Clock, Zap, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatMinutes(m) {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

function calcStreak(sessions) {
  const today = new Date().toISOString().split('T')[0];
  const hasToday = sessions.some(s => s.date === today);
  if (!hasToday) {
    // Check yesterday (in case still working today)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yd = yesterday.toISOString().split('T')[0];
    if (!sessions.some(s => s.date === yd)) return 0;
  }

  let streak = 0;
  const check = new Date();
  if (!hasToday) check.setDate(check.getDate() - 1);

  while (streak < 365) {
    const d = check.toISOString().split('T')[0];
    if (!sessions.some(s => s.date === d)) break;
    streak++;
    check.setDate(check.getDate() - 1);
  }
  return streak;
}

function getPast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div
      className="flex flex-col items-center gap-1 p-3 rounded-xl flex-1"
      style={{ background: accent + '15', border: `1px solid ${accent}33` }}
    >
      <Icon size={18} style={{ color: accent }} />
      <span className="text-lg font-bold" style={{ color: accent }}>{value}</span>
      <span className="text-[10px] text-center opacity-60 leading-tight">{label}</span>
    </div>
  );
}

export default function FocusStats() {
  const { theme, sessions } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const todaySessions = sessions.filter(s => s.date === today);
  const todayMinutes = todaySessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const todayCount = todaySessions.length;

  const streak = calcStreak(sessions);
  const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);

  const past7 = getPast7Days();
  const weekData = past7.map(date => ({
    date,
    minutes: sessions.filter(s => s.date === date).reduce((sum, s) => sum + (s.duration || 0), 0),
    label: DAY_LABELS[new Date(date + 'T12:00:00').getDay()],
    isToday: date === today,
  }));

  const maxMinutes = Math.max(...weekData.map(d => d.minutes), 1);

  const accent = theme.accent;

  return (
    <div className="flex flex-col gap-5" style={{ color: theme.text }}>
      {/* Header cards */}
      <div className="flex gap-2">
        <StatCard icon={Flame} label="Day streak" value={streak} accent={accent} />
        <StatCard icon={Clock} label="Today" value={formatMinutes(todayMinutes)} accent={accent} />
        <StatCard icon={Zap} label="Sessions today" value={todayCount} accent={accent} />
        <StatCard icon={TrendingUp} label="Total" value={formatMinutes(totalMinutes)} accent={accent} />
      </div>

      {/* Bar chart — past 7 days */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-widest opacity-40">
          Last 7 days
        </p>
        <div className="flex items-end gap-1.5 h-28">
          {weekData.map((d, i) => {
            const pct = maxMinutes > 0 ? d.minutes / maxMinutes : 0;
            return (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex-1 flex items-end">
                  <div
                    className="w-full rounded-t-md transition-all duration-500"
                    style={{
                      height: `${Math.max(pct * 100, d.minutes > 0 ? 6 : 2)}%`,
                      background: d.isToday
                        ? accent
                        : d.minutes > 0
                        ? accent + '66'
                        : theme.border,
                    }}
                    title={`${d.date}: ${formatMinutes(d.minutes)}`}
                  />
                </div>
                <span
                  className={`text-[10px] ${d.isToday ? 'font-bold' : 'opacity-50'}`}
                  style={{ color: d.isToday ? accent : theme.text }}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent sessions */}
      {sessions.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-widest opacity-40">
            Recent sessions
          </p>
          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
            {[...sessions].reverse().slice(0, 10).map(s => (
              <div
                key={s.id}
                className="flex items-center justify-between text-xs px-3 py-2 rounded-lg"
                style={{ background: theme.surface, border: `1px solid ${theme.border}` }}
              >
                <span className="opacity-60">{s.date}</span>
                <span className="capitalize opacity-70">{s.timerType || 'session'}</span>
                <span style={{ color: accent }}>{formatMinutes(s.duration || 0)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {sessions.length === 0 && (
        <div className="text-center py-8 opacity-40">
          <p className="text-sm">No sessions recorded yet.</p>
          <p className="text-xs mt-1">Start a focus timer to track progress!</p>
        </div>
      )}
    </div>
  );
}
