import { NavLink, useLocation } from 'react-router-dom';
import {
  Home, Camera, Upload, Clock, BookOpen, Settings, Pill, Zap
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/scan', label: 'Live Scan', icon: Camera },
  { to: '/upload', label: 'Upload', icon: Upload },
];

const navItems2 = [
  { to: '/history', label: 'History', icon: Clock },
  { to: '/library', label: 'Library', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={onClose}
        />
      )}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <Pill size={18} color="#fff" />
          </div>
          <div>
            <div className="sidebar-logo-text">MediScan AI</div>
            <div className="sidebar-logo-sub">Medicine Intelligence</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">Main</div>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}

          <div className="nav-section-label" style={{ marginTop: 12 }}>Tools</div>
          {navItems2.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(99,102,241,0.05))',
            border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            marginBottom: '10px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Zap size={13} color="var(--accent-light)" />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-light)' }}>AI Powered</span>
            </div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              OCR + Drug API for instant medicine identification
            </p>
          </div>
          <p style={{
            fontSize: '0.68rem',
            color: 'var(--text-muted)',
            textAlign: 'center',
            lineHeight: 1.5,
          }}>
            Created by <span style={{ color: 'var(--accent-light)', fontWeight: 600 }}>Shubham Pathania</span>
            <br />© 2026
          </p>
        </div>
      </aside>
    </>
  );
}
