import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Timer from '../Timer';
import Quote from '../Quote';
import { useApp } from '../../context/AppContext';

export default function FocusMode() {
  const { theme, todos, clearMode } = useApp();
  const [showTasks, setShowTasks] = useState(false);

  const activeTasks = todos.filter(t => !t.completed);
  const topTask = activeTasks[0];

  return (
    <div className="relative flex flex-col items-center justify-center h-full w-full animate-fade-in">
      {/* Quote — top right */}
      {!clearMode && (
        <div className="absolute top-6 right-6">
          <Quote />
        </div>
      )}

      {/* Center: Timer */}
      <div className="flex flex-col items-center gap-6">
        <Timer size="large" />

        {/* Priority task */}
        {topTask && (
          <div
            className="flex flex-col items-center gap-1 max-w-xs text-center animate-slide-up"
          >
            <p className="text-xs uppercase tracking-widest font-semibold opacity-40" style={{ color: theme.text }}>
              Current task
            </p>
            <p
              className="text-sm font-medium leading-snug"
              style={{ color: theme.text }}
            >
              {topTask.text}
            </p>
          </div>
        )}

        {/* Task list toggle */}
        {!clearMode && activeTasks.length > 1 && (
          <button
            onClick={() => setShowTasks(v => !v)}
            className="flex items-center gap-1.5 text-xs transition-all duration-200 px-3 py-1.5 rounded-full"
            style={{
              background: theme.surface,
              border: `1px solid ${theme.border}`,
              color: theme.subtext,
            }}
          >
            {showTasks ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            {showTasks ? 'Hide tasks' : `${activeTasks.length - 1} more task${activeTasks.length - 1 > 1 ? 's' : ''}`}
          </button>
        )}

        {/* Task mini list */}
        {showTasks && (
          <div
            className="flex flex-col gap-1.5 w-72 max-h-48 overflow-y-auto rounded-xl p-3 animate-scale-in"
            style={{
              background: theme.surface,
              border: `1px solid ${theme.border}`,
            }}
          >
            {activeTasks.slice(1).map(t => (
              <div
                key={t.id}
                className="text-sm px-2 py-1.5 rounded-lg"
                style={{ color: theme.subtext }}
              >
                {t.text}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
