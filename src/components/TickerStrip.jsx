import React from 'react';
import { Flame, CheckCircle, Zap } from 'lucide-react';

const TICKER_ITEMS = [
  { text: "Priya just submitted Day 34 · React", icon: <CheckCircle size={13} color="#10B981" /> },
  { text: "Arjun hit a 21-day streak 🔥", icon: <Flame size={13} color="#FF6B35" /> },
  { text: "Sana shipped Day 8 · Python", icon: <Zap size={13} color="#F7931E" /> },
  { text: "Rohan protected streak with Freeze ❄️", icon: <Zap size={13} color="#38BDF8" /> },
  { text: "Kavya completed Day 12 · Node.js", icon: <CheckCircle size={13} color="#10B981" /> },
  { text: "Dev hit a 14-day streak 🔥", icon: <Flame size={13} color="#FF6B35" /> }
];

export default function TickerStrip() {
  // Duplicate for seamless looping marquee
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div className="ticker-container">
      <div className="ticker-track">
        {items.map((item, idx) => (
          <div key={idx} className="ticker-pill">
            {item.icon}
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
