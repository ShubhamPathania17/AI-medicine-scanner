import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, Search } from 'lucide-react';

const pageTitles = {
  '/': { title: 'Dashboard', subtitle: 'Welcome back — scan or upload a medicine' },
  '/scan': { title: 'Live Scanner', subtitle: 'Point your camera at a medicine strip' },
  '/upload': { title: 'Upload Image', subtitle: 'Upload a photo for AI analysis' },
  '/history': { title: 'Scan History', subtitle: 'Your previous medicine scans' },
  '/library': { title: 'Medicine Library', subtitle: 'Search our drug database' },
  '/settings': { title: 'Settings', subtitle: 'Configure your preferences' },
};

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const info = pageTitles[pathname] || { title: 'MediScan AI', subtitle: '' };

  return (
    <header className="topbar">
      <button
        className="btn btn-ghost"
        style={{ padding: '6px', display: 'none', background: 'transparent' }}
        id="menu-btn"
        onClick={onMenuClick}
        aria-label="Toggle menu"
      >
        <Menu size={20} />
      </button>
      <style>{`@media(max-width:768px){#menu-btn{display:flex!important}}`}</style>

      <div>
        <div className="topbar-title">{info.title}</div>
        <div className="topbar-subtitle">{info.subtitle}</div>
      </div>

      <div className="topbar-spacer" />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="pulse-dot" />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>API Live</span>
        </div>
      </div>
    </header>
  );
}
