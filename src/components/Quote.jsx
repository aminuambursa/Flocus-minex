import React from 'react';
import { useApp } from '../context/AppContext';
import { getDailyQuote } from '../data/quotes';

const quote = getDailyQuote();

export default function Quote({ className = '' }) {
  const { theme } = useApp();

  return (
    <div className={`flex flex-col gap-0.5 text-right max-w-xs ${className}`}>
      <p
        className="text-xs leading-relaxed italic"
        style={{ color: theme.subtext }}
      >
        "{quote.text}"
      </p>
      <p
        className="text-[10px] font-semibold uppercase tracking-wider"
        style={{ color: theme.subtext, opacity: 0.6 }}
      >
        — {quote.author}
      </p>
    </div>
  );
}
