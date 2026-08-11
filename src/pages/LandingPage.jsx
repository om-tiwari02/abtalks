import React, { Suspense, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Flame, ArrowRight, ShieldCheck, Github, Linkedin, Award, Code2 } from 'lucide-react';
import TickerStrip from '../components/TickerStrip';
import Flame3D from '../components/3d/Flame3D';

export default function LandingPage({ onOpenLogin }) {
  const VIDEO_URL = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4";

  const videoRef = useRef(null);

  // Perfect Instantaneous Scroll-Scrub & Top-Autoplay Cycle Engine:
  // 1. At top of page (scrollY <= 10): Video autoplays continuously in 60fps loop.
  // 2. Scrolling down (scrollY > 10): Autoplay stops instantly. Video frame updates INSTANTLY & SIMULTANEOUSLY with scroll position (0 lag!).
  // 3. Pausing scroll down the page: Video stays frozen on that exact frame.
  // 4. Scrolling up: Video rewinds INSTANTLY in 1:1 sync with scroll up.
  // 5. Scrolling back to top: Continuous autoplay loop resumes automatically!
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const handleScroll = () => {
      if (!videoEl || isNaN(videoEl.duration) || videoEl.duration === 0) return;

      const currentY = window.scrollY;

      if (currentY <= 15) {
        // At Top of Page -> Resume native 60fps autoplay loop
        if (videoEl.paused) {
          videoEl.play().catch(() => {});
        }
      } else {
        // Down the Page -> Stop autoplay and scrub INSTANTLY with scroll (Zero Lag!)
        if (!videoEl.paused) {
          videoEl.pause();
        }

        const maxScroll = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1
        );
        const scrollFraction = Math.min(1, Math.max(0, currentY / maxScroll));
        const safeDuration = Math.max(0.1, videoEl.duration - 0.05);

        // Simultaneous, instant 1:1 frame positioning
        videoEl.currentTime = scrollFraction * safeDuration;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check on mount

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div style={{ width: '100%', position: 'relative', overflowX: 'hidden' }}>
      {/* 100% FULL-BLEED FIXED BACKGROUND VIDEO */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden'
        }}
      >
        <video
          ref={videoRef}
          src={VIDEO_URL}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />
        {/* Subtle Overlay for Text Readability */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(10, 10, 11, 0.35)',
            zIndex: 1
          }}
        />
      </div>

      {/* 100% TRANSPARENT CONTENT OVERLAYS */}
      <div style={{ position: 'relative', zIndex: 10, width: '100%', background: 'transparent' }}>
        {/* HERO SECTION */}
        <section
          style={{
            position: 'relative',
            minHeight: 'calc(100vh - var(--header-height))',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'clamp(60px, 10vw, 120px) clamp(16px, 4vw, 40px)',
            textAlign: 'center',
            background: 'transparent'
          }}
        >
          {/* Hero Content */}
          <div style={{ maxWidth: '820px', margin: '0 auto' }}>
            {/* Pill Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 18px',
                background: 'rgba(255, 107, 53, 0.2)',
                border: '1px solid rgba(255, 107, 53, 0.5)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                borderRadius: 'var(--radius-pill)',
                color: '#FF6B35',
                fontSize: 'clamp(0.8rem, 1.1vw, 0.95rem)',
                fontWeight: 600,
                marginBottom: '24px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
              }}
            >
              <Flame size={16} color="#FF6B35" />
              <span>2,400+ students building daily in India</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              style={{
                fontSize: 'clamp(2.5rem, 8vw, 5.2rem)',
                fontWeight: 300,
                letterSpacing: '-0.03em',
                lineHeight: 1.05,
                color: '#F5F5F7',
                marginBottom: '20px',
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.85)'
              }}
            >
              Build Daily.<br />
              Prove It.<br />
              Get <span className="flame-text" style={{ fontWeight: 700 }}>Seen.</span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              style={{
                fontSize: 'clamp(0.95rem, 1.6vw, 1.25rem)',
                color: 'rgba(255, 255, 255, 0.95)',
                lineHeight: 1.6,
                marginBottom: '36px',
                maxWidth: '660px',
                margin: '0 auto 36px',
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)'
              }}
            >
              A 60-day coding challenge for Indian college students. Commit code. Post proof. Build a streak recruiters actually notice.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              style={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px'
              }}
            >
              <Link to="/dashboard" className="flame-btn" style={{ minWidth: '220px' }}>
                <span>Start Day 1</span>
                <ArrowRight size={18} />
              </Link>

              <button
                onClick={onOpenLogin}
                className="ghost-btn"
                style={{
                  minWidth: '180px',
                  padding: '14px 24px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '0.95rem',
                  background: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.4)'
                }}
              >
                Demo Student Login
              </button>
            </motion.div>
          </div>
        </section>

        {/* LIVE TICKER STRIP (100% TRANSPARENT BACKGROUND) */}
        <div style={{ background: 'rgba(10, 10, 11, 0.4)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
          <TickerStrip />
        </div>

        {/* 3 PILLARS SECTION (100% TRANSPARENT BACKGROUND) */}
        <section
          id="pillars"
          style={{
            padding: 'clamp(60px, 8vw, 100px) 0',
            background: 'transparent'
          }}
        >
          <div className="page-content-wrapper">
            <div style={{ textAlign: 'center', marginBottom: 'clamp(32px, 5vw, 56px)' }}>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.6rem)', fontWeight: 600, letterSpacing: '-0.02em', marginBottom: '12px', textShadow: '0 4px 16px rgba(0,0,0,0.9)' }}>
                The 60-Day Protocol
              </h2>
              <p style={{ fontSize: 'clamp(0.9rem, 1.3vw, 1.1rem)', color: 'rgba(255, 255, 255, 0.9)', maxWidth: '560px', margin: '0 auto', textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>
                Designed specifically for college developers in India to build real-world software & land interviews.
              </p>
            </div>

            <div className="grid-responsive-3">
              {/* Card 1 */}
              <div className="glass-card" style={{ background: 'rgba(18, 18, 20, 0.55)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: 'rgba(255, 107, 53, 0.2)',
                    color: '#FF6B35',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '18px'
                  }}
                >
                  <Code2 size={24} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px' }}>1. Build Daily</h3>
                <p style={{ fontSize: '0.925rem', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.6 }}>
                  60 structured, production-grade tasks covering React 19, Node.js REST APIs, MongoDB, Redis, and System Design.
                </p>
              </div>

              {/* Card 2 */}
              <div className="glass-card" style={{ background: 'rgba(18, 18, 20, 0.55)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: 'rgba(56, 189, 248, 0.2)',
                    color: '#38BDF8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '18px'
                  }}
                >
                  <ShieldCheck size={24} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px' }}>2. Prove It</h3>
                <p style={{ fontSize: '0.925rem', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.6 }}>
                  Submit verified GitHub PRs and public LinkedIn proof posts for every day to lock in your streak progress.
                </p>
              </div>

              {/* Card 3 */}
              <div className="glass-card" style={{ background: 'rgba(18, 18, 20, 0.55)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: 'rgba(16, 185, 129, 0.2)',
                    color: '#10B981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '18px'
                  }}
                >
                  <Award size={24} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '8px' }}>3. Get Seen</h3>
                <p style={{ fontSize: '0.925rem', color: 'rgba(255, 255, 255, 0.85)', lineHeight: 1.6 }}>
                  Unforgeable public heatmaps and verified streak badges shared directly with top startup recruiters.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3D STREAK FREEZE FEATURE CALLOUT (100% TRANSPARENT BACKGROUND) */}
        <section style={{ padding: '0 0 clamp(60px, 8vw, 100px)', background: 'transparent' }}>
          <div className="page-content-wrapper">
            <div className="glass-card glow-card" style={{ padding: 'clamp(28px, 5vw, 44px)', background: 'rgba(18, 18, 20, 0.65)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 107, 53, 0.35)' }}>
              <div className="grid-responsive-2" style={{ alignItems: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <Suspense fallback={<div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🔥 Loading 3D Flame...</div>}>
                    <Flame3D />
                  </Suspense>
                </div>

                <div>
                  <div style={{ fontSize: '0.85rem', color: '#FF6B35', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Streak Freeze Protection Engine
                  </div>
                  <h3 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)', fontWeight: 600, marginBottom: '14px' }}>
                    Built for Real College Schedules
                  </h3>
                  <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.6, marginBottom: '28px' }}>
                    Semester exams? Hackathons? Earn 1 3D Ice Freeze for every 7-day streak. Automatically protects your hard-earned streak when life happens.
                  </p>
                  <Link to="/dashboard" className="flame-btn">
                    Explore Student Dashboard →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer
          style={{
            borderTop: '1px solid var(--border-subtle)',
            padding: '36px 20px',
            textAlign: 'center',
            fontSize: '0.85rem',
            color: 'rgba(255, 255, 255, 0.7)',
            background: 'rgba(10, 10, 11, 0.6)',
            backdropFilter: 'blur(8px)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '16px' }}>
            <a href="https://github.com" target="_blank" rel="noreferrer" style={{ color: 'var(--text-secondary)' }}>
              <Github size={20} />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" style={{ color: 'var(--text-secondary)' }}>
              <Linkedin size={20} />
            </a>
          </div>
          <p>© 2026 ABTalks Redesign. Built for Indian Developers.</p>
        </footer>
      </div>
    </div>
  );
}
