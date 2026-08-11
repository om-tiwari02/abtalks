import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Flame, ArrowLeft, LogOut, User } from 'lucide-react';

export default function Navbar({ isLoggedIn, onOpenLogin, onLogout, studentData }) {
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  return (
    <header className="top-navbar">
      <div className="navbar-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {!isHome && (
            <button
              onClick={() => navigate(-1)}
              aria-label="Go Back"
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <Link to="/" className="brand-logo">
            <div className="brand-icon">
              <Flame size={18} fill="#0A0A0B" color="#0A0A0B" />
            </div>
            <span>ABTalks</span>
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/dashboard"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255, 107, 53, 0.1)',
                  border: '1px solid rgba(255, 107, 53, 0.3)',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-pill)',
                  textDecoration: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: 'var(--accent-flame-gradient)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0A0A0B'
                  }}
                >
                  <User size={14} />
                </div>
                <span className="hide-on-mobile">{studentData?.name || 'Priya'}</span>
              </Link>

              <button
                onClick={onLogout}
                className="ghost-btn"
                title="Logout"
                style={{ padding: '6px 14px', minHeight: '36px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <LogOut size={14} />
                <span className="hide-on-mobile">Logout</span>
              </button>
            </div>
          ) : (
            <button className="ghost-btn" onClick={onOpenLogin}>
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
