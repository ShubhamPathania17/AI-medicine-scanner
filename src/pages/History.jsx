import { motion } from 'framer-motion';
import { Clock, Pill, Trash2, Camera, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useHistory, useToast } from '../context/AppContext';

export default function History() {
  const { history, clearHistory } = useHistory();
  const toast = useToast();

  const handleClear = () => {
    clearHistory();
    toast('History cleared', 'info');
  };

  if (history.length === 0) {
    return (
      <div className="page-content">
        <div className="empty-state card">
          <div className="empty-icon"><Clock size={28} /></div>
          <h3>No scan history</h3>
          <p style={{ fontSize: '0.875rem' }}>Your scanned medicines will appear here</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <Link to="/scan"><button className="btn btn-primary"><Camera size={14} /> Live Scan</button></Link>
            <Link to="/upload"><button className="btn btn-secondary"><Upload size={14} /> Upload</button></Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <span className="badge badge-accent" style={{ marginBottom: 6 }}>{history.length} records</span>
        </div>
        <button className="btn btn-danger btn-sm" onClick={handleClear}>
          <Trash2 size={13} /> Clear All
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {history.map((item, i) => (
          <motion.div
            key={i}
            className="history-item"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="history-thumb">
              {item.image
                ? <img src={item.image} alt="" />
                : <Pill size={20} color="var(--accent-light)" />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                {item.name || 'Unknown Medicine'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {item.type || 'Type unknown'} · {item.date}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
              <span className={`badge ${(item.confidence || 0) >= 0.75 ? 'badge-success' : 'badge-warning'}`}>
                {Math.round((item.confidence || 0.8) * 100)}% match
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
