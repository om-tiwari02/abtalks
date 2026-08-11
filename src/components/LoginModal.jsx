import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Flame, ArrowRight, ShieldCheck, UserCheck, LogIn, UserPlus, AlertCircle, Loader2 } from 'lucide-react';
import { authSignIn, authSignUp, authSignInWithGoogle } from '../services/api';
import { getSupabaseUrl } from '../services/supabaseClient';

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [tab, setTab] = useState('signin'); // 'signin' | 'signup'
  
  // Sign In Form State
  const [email, setEmail] = useState('priya.sharma@college.edu');
  const [password, setPassword] = useState('••••••••••••');

  // Sign Up Form State
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupTrack, setSignupTrack] = useState('Web Development');

  // Async UI State
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setErrorMessage('');
    const res = await authSignInWithGoogle();
    setGoogleLoading(false);
    if (res.error) {
      setErrorMessage(res.error);
    } else {
      onLoginSuccess();
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setErrorMessage('');
    const res = await authSignIn('priya@college.edu', 'password123');
    setLoading(false);
    if (res.error) {
      setErrorMessage(res.error);
    } else {
      onLoginSuccess();
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    const res = await authSignIn(email, password);
    setLoading(false);
    if (res.error) {
      setErrorMessage(res.error);
    } else {
      onLoginSuccess();
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (!signupName.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    const res = await authSignUp(signupEmail, signupPassword, signupName, signupTrack);
    setLoading(false);
    if (res.error) {
      setErrorMessage(res.error);
    } else {
      onLoginSuccess();
    }
  };

  return (
    <AnimatePresence>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)'
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="glass-card"
          style={{
            width: '100%',
            maxWidth: '460px',
            background: '#121214',
            border: '1px solid rgba(255, 107, 53, 0.35)',
            borderRadius: 'var(--radius-lg)',
            padding: 'clamp(20px, 4vw, 32px)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.95)',
            position: 'relative'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              position: 'absolute',
              top: '18px',
              right: '18px',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '14px',
                background: 'var(--accent-flame-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px',
                boxShadow: '0 4px 20px rgba(255, 107, 53, 0.4)'
              }}
            >
              <Flame size={28} color="#0A0A0B" fill="#0A0A0B" />
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Welcome to ABTalks
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Join 2,400+ Indian college developers building daily
            </p>
          </div>

          {/* Tab Switcher: Sign In vs Create Account */}
          <div className="tab-container" style={{ marginBottom: '20px' }}>
            <button
              type="button"
              className={`tab-btn ${tab === 'signin' ? 'active' : ''}`}
              onClick={() => { setTab('signin'); setErrorMessage(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'signup' ? 'active' : ''}`}
              onClick={() => { setTab('signup'); setErrorMessage(''); }}
            >
              Create Account
            </button>
            <div
              className="tab-indicator"
              style={{
                left: tab === 'signin' ? '4px' : '50%',
                width: 'calc(50% - 4px)'
              }}
            />
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div
              style={{
                padding: '10px 14px',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: 'var(--radius-sm)',
                color: '#EF4444',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Continue with Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            style={{
              width: '100%',
              fontSize: '0.95rem',
              fontWeight: 600,
              padding: '12px 20px',
              marginBottom: '10px',
              borderRadius: 'var(--radius-md)',
              background: '#ffffff',
              color: '#1f1f1f',
              border: '1px solid #dadce0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            {googleLoading ? (
              <Loader2 size={18} className="animate-spin" color="#1f1f1f" />
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            )}
            <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </button>

          {/* Primary Demo Button for instant evaluation */}
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading || googleLoading}
            className="flame-btn"
            style={{ width: '100%', fontSize: '0.95rem', padding: '14px 20px', marginBottom: '16px' }}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <UserCheck size={18} />}
            <span>Continue as Demo Student (Priya)</span>
            <ArrowRight size={18} />
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px',
              color: 'var(--text-muted)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
            <span>Or {tab === 'signin' ? 'enter email' : 'register details'}</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
          </div>

          {/* Form Tabs */}
          {tab === 'signin' ? (
            <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  className="input-field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Password
                </label>
                <input
                  type="password"
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="ghost-btn"
                style={{ width: '100%', marginTop: '6px', minHeight: '44px' }}
              >
                <LogIn size={16} style={{ marginRight: 6 }} />
                <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Rahul Verma"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  College Email Address
                </label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="rahul@college.ac.in"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Select Learning Track
                </label>
                <select
                  className="input-field"
                  value={signupTrack}
                  onChange={(e) => setSignupTrack(e.target.value)}
                  style={{ background: 'var(--bg-input)', cursor: 'pointer' }}
                >
                  <option value="Web Development">Web Development (React / Node / Mongo)</option>
                  <option value="Mobile App Development">Mobile App Development (React Native / Flutter)</option>
                  <option value="AI & Data Science">AI & Data Science (Python / TensorFlow)</option>
                  <option value="DevOps & Cloud">DevOps & Cloud Engineering (Docker / AWS)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Create Password
                </label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="At least 6 characters"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="ghost-btn"
                style={{ width: '100%', marginTop: '6px', minHeight: '44px' }}
              >
                <UserPlus size={16} style={{ marginRight: 6 }} />
                <span>{loading ? 'Creating Account...' : 'Sign Up & Start Streak'}</span>
              </button>
            </form>
          )}

          {/* Footer note */}
          <div
            style={{
              marginTop: '18px',
              padding: '10px 14px',
              background: 'rgba(34, 197, 94, 0.1)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              fontSize: '0.75rem',
              color: '#22C55E',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <ShieldCheck size={16} style={{ flexShrink: 0 }} />
            <span>
              Real Supabase Auth Active ({getSupabaseUrl().replace(/^https?:\/\//, '').split('.')[0]}.supabase.co). Live signup & login enabled.
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

