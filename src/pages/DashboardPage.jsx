import React, { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Flame, Snowflake, Trophy, Lock, GitCommit, Info, Sparkles } from 'lucide-react';
import Heatmap from '../components/Heatmap';
import IceShard3D from '../components/3d/IceShard3D';

export default function DashboardPage({ studentData, daysData, isEmptyState, isShattered, onShatterFreeze }) {
  // Determine stats based on isEmptyState toggle
  const streakCount = isEmptyState ? 0 : studentData.currentStreak;
  const daysCompleted = isEmptyState ? 0 : studentData.totalDaysCompleted;
  const progressPercent = Math.round((daysCompleted / studentData.challengeLength) * 100);

  // Icon mapping helper for achievements
  const getBadgeIcon = (iconName) => {
    switch (iconName) {
      case 'GitCommit': return <GitCommit size={16} />;
      case 'Flame': return <Flame size={16} color="#FF6B35" />;
      case 'Trophy': return <Trophy size={16} />;
      default: return <Trophy size={16} />;
    }
  };

  return (
    <div className="page-content-wrapper" style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(18px, 3vw, 32px)' }}>
      {/* STUDENT PROFILE HEADER */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          paddingBottom: '4px'
        }}
      >
        <div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.3rem)', fontWeight: 700, letterSpacing: '-0.02em' }}>
            {studentData.name}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
            <span
              style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                background: 'rgba(255, 255, 255, 0.06)',
                padding: '4px 12px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              {studentData.track}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Target: 60-Day Streak
            </span>
          </div>
        </div>

        {/* Pulsing Flame Streak Counter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(255, 107, 53, 0.12)',
            border: '1px solid rgba(255, 107, 53, 0.4)',
            padding: '10px 20px',
            borderRadius: 'var(--radius-pill)',
            boxShadow: '0 4px 16px rgba(255, 107, 53, 0.15)'
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            style={{ display: 'flex', alignItems: 'center' }}
          >
            <Flame size={24} color="#FF6B35" fill="#FF6B35" />
          </motion.div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            style={{
              fontSize: '1.4rem',
              fontWeight: 700,
              color: '#FF6B35'
            }}
          >
            {streakCount}d Streak
          </motion.span>
        </div>
      </div>

      {/* DASHBOARD TOP GRID (2-COLUMNS ON TABLET & DESKTOP) */}
      <div className="grid-responsive-2">
        {/* TODAY'S TASK CARD (FOCAL POINT) */}
        <div className="glass-card glow-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#FF6B35',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Sparkles size={14} />
                {isEmptyState ? "Day 1 Task — Start Here" : "Today's Challenge · Day 12"}
              </span>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  padding: '3px 10px',
                  borderRadius: '4px'
                }}
              >
                2026-06-12
              </span>
            </div>

            <h2 style={{ fontSize: 'clamp(1.15rem, 2vw, 1.45rem)', fontWeight: 600, lineHeight: 1.4, marginBottom: '18px' }}>
              {isEmptyState
                ? "Set up your GitHub repo and ship a Hello World"
                : "Build a REST API for a Todo app with CRUD operations"}
            </h2>
          </div>

          <Link
            to={isEmptyState ? "/day/1" : "/day/12"}
            className="flame-btn"
            style={{ width: '100%', marginTop: '14px' }}
          >
            <span>{isEmptyState ? "Begin Day 1 →" : "Continue Challenge →"}</span>
          </Link>
        </div>

        {/* 3D STREAK FREEZE WIDGET (3D MOMENT #2) */}
        <div
          className="glass-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.08) 0%, rgba(18, 18, 20, 0.95) 100%)',
            borderColor: 'rgba(56, 189, 248, 0.3)'
          }}
        >
          <div style={{ flex: 1, paddingRight: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38BDF8', fontWeight: 600, fontSize: '0.95rem', marginBottom: '6px' }}>
              <Snowflake size={18} />
              <span>Streak Freeze Engine</span>
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
              {studentData.freezesAvailable}/3 Freezes Ready
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.45, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Info size={14} style={{ flexShrink: 0 }} />
              <span>Earn 1 freeze every 7-day streak. Auto-protects missed days.</span>
            </p>

            <button
              onClick={() => onShatterFreeze(!isShattered)}
              style={{
                marginTop: '14px',
                background: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                color: '#38BDF8',
                fontSize: '0.8rem',
                fontWeight: 600,
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                cursor: 'pointer'
              }}
            >
              {isShattered ? "Reset Shard" : "Simulate Missed Day Shatter"}
            </button>
          </div>

          {/* 3D Ice Shard Canvas */}
          <div style={{ flexShrink: 0 }}>
            <Suspense fallback={<div style={{ width: 100, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: '#38BDF8' }}>❄️</div>}>
              <IceShard3D isShattered={isShattered} />
            </Suspense>
          </div>
        </div>
      </div>

      {/* EMPTY STATE VS ACTIVE STREAK HEATMAP */}
      {isEmptyState ? (
        <div
          className="glass-card"
          style={{
            padding: '40px 20px',
            textAlign: 'center',
            background: 'rgba(255, 107, 53, 0.05)',
            borderColor: 'rgba(255, 107, 53, 0.2)'
          }}
        >
          <div style={{ fontSize: '2.8rem', marginBottom: '14px' }}>🔥</div>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 600, marginBottom: '8px' }}>
            Every streak starts here
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto 24px' }}>
            Complete Day 1 to ignite your 60-day heatmap and earn your first streak badge.
          </p>
          <Link to="/day/1" className="flame-btn" style={{ padding: '12px 28px' }}>
            Start Day 1 Now →
          </Link>
        </div>
      ) : (
        <>
          {/* PROGRESS SECTION */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Overall Challenge Progress
              </span>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#FF6B35' }}>
                {daysCompleted}/60 days ({progressPercent}%)
              </span>
            </div>

            {/* Animated Progress Bar */}
            <div
              style={{
                width: '100%',
                height: '10px',
                background: 'rgba(255, 255, 255, 0.08)',
                borderRadius: 'var(--radius-pill)',
                overflow: 'hidden'
              }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  height: '100%',
                  background: 'var(--accent-flame-gradient)',
                  borderRadius: 'var(--radius-pill)'
                }}
              />
            </div>

            {/* Heatmap Grid */}
            <div style={{ marginTop: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  60-Day Consistency Heatmap
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Hover / Tap cells to inspect
                </span>
              </div>
              <Heatmap days={daysData} />
            </div>
          </div>

          {/* ACHIEVEMENTS ROW */}
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '12px', color: 'var(--text-primary)' }}>
              Earned Badges ({studentData.badges.filter(b => b.earned).length}/{studentData.badges.length})
            </div>

            <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
              {studentData.badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`badge-chip ${badge.earned ? 'earned' : 'locked'}`}
                >
                  {badge.earned ? getBadgeIcon(badge.icon) : <Lock size={14} />}
                  <span style={{ fontWeight: 500 }}>{badge.name}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
