import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sliders, X, Sparkles } from 'lucide-react';

export default function DemoPanel({
  onToggleEmptyState,
  isEmptyState,
  onSetDayState,
  currentDay12State,
  onShatterFreeze,
  isShattered
}) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <button
        className="demo-panel-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Judge Demo Controls"
      >
        <Sliders size={14} color="#FF6B35" />
        <span>Demo Controls</span>
      </button>

      {isOpen && (
        <div className="demo-modal">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 600 }}>
              <Sparkles size={16} color="#FF6B35" />
              <span>Judge Test Panel</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: '#A1A1AA', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          </div>

          <p style={{ fontSize: '0.75rem', color: '#A1A1AA', marginBottom: '10px' }}>
            Quickly test edge cases and 3D interactions:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button
              className="demo-btn"
              style={{ borderLeft: isEmptyState ? '3px solid #FF6B35' : 'none' }}
              onClick={() => {
                onToggleEmptyState(!isEmptyState);
                navigate('/dashboard');
              }}
            >
              {isEmptyState ? '✓ Reset to Active Streak' : '⚡ Simulate Day 1 Empty State (0 Streak)'}
            </button>

            <button
              className="demo-btn"
              style={{ borderLeft: '3px solid #38BDF8' }}
              onClick={() => {
                onShatterFreeze(!isShattered);
              }}
            >
              {isShattered ? '❄️ Reset 3D Ice Shard' : '🧊 Shatter 3D Freeze Shard'}
            </button>

            <div style={{ fontSize: '0.75rem', color: '#71717A', marginTop: '8px', fontWeight: 600 }}>
              Day 12 Route State Overrides:
            </div>

            {['today', 'completed', 'frozen', 'missed', 'future'].map((state) => (
              <button
                key={state}
                className="demo-btn"
                style={{
                  textTransform: 'capitalize',
                  background: currentDay12State === state ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255,255,255,0.05)',
                  borderColor: currentDay12State === state ? '#FF6B35' : 'rgba(255,255,255,0.08)'
                }}
                onClick={() => {
                  onSetDayState(state);
                  navigate(`/day/12?state=${state}`);
                }}
              >
                Set Day 12 to <strong>"{state}"</strong>
              </button>
            ))}

            <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
              <button className="demo-btn" onClick={() => navigate('/')}>Landing Page (/)</button>
              <button className="demo-btn" onClick={() => navigate('/dashboard')}>Dashboard</button>
              <button className="demo-btn" onClick={() => navigate('/day/12')}>Day 12</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
