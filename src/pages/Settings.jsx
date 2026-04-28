import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Server, Key, Globe, Bell, Trash2, Save } from 'lucide-react';
import { useToast, useHistory } from '../context/AppContext';

export default function Settings() {
  const toast = useToast();
  const { clearHistory } = useHistory();
  const [apiUrl, setApiUrl] = useState(import.meta.env.VITE_API_URL || 'http://localhost:8000');
  const [lang, setLang] = useState('en');
  const [voiceOutput, setVoiceOutput] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const handleSave = () => {
    localStorage.setItem('api-url', apiUrl);
    toast('Settings saved!', 'success');
  };

  const handleClear = () => {
    clearHistory();
    toast('History cleared', 'info');
  };

  return (
    <div className="page-content" style={{ maxWidth: 680 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* API Config */}
        <motion.div className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Server size={16} color="var(--accent-light)" />
              <span className="card-title">Backend Configuration</span>
            </div>
          </div>
          <div className="input-wrap" style={{ marginBottom: 12 }}>
            <label className="input-label">API Base URL</label>
            <input className="input" value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="http://localhost:8000" />
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            The FastAPI backend URL. Update this when deploying to production.
          </p>
        </motion.div>

        {/* Language */}
        <motion.div className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Globe size={16} color="var(--info)" />
              <span className="card-title">Language & Region</span>
            </div>
          </div>
          <div className="input-wrap">
            <label className="input-label">OCR Language</label>
            <select className="input" value={lang} onChange={e => setLang(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="es">Spanish</option>
            </select>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Bell size={16} color="var(--success)" />
              <span className="card-title">Features</span>
            </div>
          </div>
          {[
            { label: 'Voice Output', sublabel: 'Read medicine info aloud (Text-to-Speech)', state: voiceOutput, set: setVoiceOutput },
            { label: 'Notifications', sublabel: 'Toast notifications on scan events', state: notifications, set: setNotifications },
          ].map(({ label, sublabel, state, set }, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i === 0 ? '1px solid var(--border)' : 'none' }}>
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)' }}>{label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sublabel}</div>
              </div>
              <button
                onClick={() => set(v => !v)}
                style={{
                  width: 44, height: 24, borderRadius: 100,
                  background: state ? 'var(--accent)' : 'var(--bg-elevated)',
                  border: '1px solid var(--border)', position: 'relative', transition: 'all 0.2s',
                }}
              >
                <div style={{
                  width: 16, height: 16, borderRadius: '50%', background: '#fff',
                  position: 'absolute', top: 3, left: state ? 24 : 4,
                  transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }} />
              </button>
            </div>
          ))}
        </motion.div>

        {/* Danger zone */}
        <motion.div className="card" style={{ borderColor: 'rgba(239,68,68,0.2)' }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Trash2 size={16} color="var(--danger)" />
              <span className="card-title" style={{ color: 'var(--danger)' }}>Danger Zone</span>
            </div>
          </div>
          <p style={{ fontSize: '0.875rem', marginBottom: 14 }}>This will permanently delete all your scan history.</p>
          <button className="btn btn-danger" onClick={handleClear}><Trash2 size={13} /> Clear All History</button>
        </motion.div>

        <button className="btn btn-primary btn-lg" onClick={handleSave}>
          <Save size={15} /> Save Settings
        </button>
      </div>
    </div>
  );
}
