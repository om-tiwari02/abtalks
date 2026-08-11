import React from 'react';

export function DashboardSkeleton() {
  return (
    <div style={{ width: '100%', padding: 'clamp(16px, 4vw, 36px)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header skeleton */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ width: '180px', height: '28px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px' }} />
          <div style={{ width: '110px', height: '18px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px' }} />
        </div>
        <div style={{ width: '110px', height: '40px', background: 'rgba(255,107,53,0.1)', borderRadius: '20px' }} />
      </div>

      {/* 2-Column cards skeleton */}
      <div className="grid-responsive-2">
        <div className="glass-card" style={{ height: '180px', background: 'rgba(255,255,255,0.03)' }} />
        <div className="glass-card" style={{ height: '180px', background: 'rgba(255,255,255,0.03)' }} />
      </div>

      {/* Heatmap skeleton */}
      <div className="glass-card" style={{ height: '260px', background: 'rgba(255,255,255,0.03)' }} />
    </div>
  );
}

export function DaySkeleton() {
  return (
    <div style={{ width: '100%', padding: 'clamp(16px, 4vw, 36px)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ width: '160px', height: '32px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px' }} />
      <div style={{ width: '100%', height: '48px', background: 'rgba(255,255,255,0.04)', borderRadius: '24px' }} />
      <div className="grid-responsive-2">
        <div className="glass-card" style={{ height: '280px', background: 'rgba(255,255,255,0.03)' }} />
        <div className="glass-card" style={{ height: '280px', background: 'rgba(255,255,255,0.03)' }} />
      </div>
    </div>
  );
}
