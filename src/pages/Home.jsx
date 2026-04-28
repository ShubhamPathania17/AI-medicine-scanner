import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Camera, Upload, Clock, Activity, Pill, TrendingUp, ArrowRight, Zap, Shield, Search } from 'lucide-react';
import { useHistory } from '../context/AppContext';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay, ease: 'easeOut' },
});

function StatCard({ value, label, change, color }) {
  return (
    <div className="stat-card">
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
      {change && <div className="stat-change up">{change}</div>}
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc, color, to }) {
  return (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <motion.div className="card card-hover" whileHover={{ scale: 1.02 }} style={{ height: '100%' }}>
        <div style={{
          width: 44, height: 44, borderRadius: 'var(--radius-md)',
          background: `${color}18`, border: `1px solid ${color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
        }}>
          <Icon size={20} color={color} />
        </div>
        <h3 style={{ marginBottom: 6 }}>{title}</h3>
        <p style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{desc}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 14, color: 'var(--accent-light)', fontSize: '0.8rem', fontWeight: 500 }}>
          Get started <ArrowRight size={12} />
        </div>
      </motion.div>
    </Link>
  );
}

export default function Home() {
  const { history } = useHistory();

  return (
    <div className="page-content">
      {/* Hero */}
      <motion.div {...fadeUp(0)} style={{ marginBottom: 32 }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(99,102,241,0.03))',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: 'var(--radius-xl)',
          padding: '36px 32px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: -60, right: -60,
            width: 240, height: 240,
            background: 'radial-gradient(circle, rgba(99,102,241,0.15), transparent 70%)',
            borderRadius: '50%',
          }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span className="badge badge-accent"><Zap size={10} /> AI Powered</span>
            <span className="badge badge-success">Live</span>
          </div>
          <h1 style={{ fontSize: '2rem', marginBottom: 10 }}>
            Identify Any Medicine<br />
            <span style={{ color: 'var(--accent-light)' }}>Instantly with AI</span>
          </h1>
          <p style={{ maxWidth: 520, fontSize: '0.95rem', lineHeight: 1.7, marginBottom: 20 }}>
            Scan a medicine strip or upload a photo. Our AI uses OCR + drug databases to identify medicines, uses, warnings, and alternatives in seconds.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/scan"><button className="btn btn-primary btn-lg"><Camera size={16} /> Start Scanning</button></Link>
            <Link to="/upload"><button className="btn btn-secondary btn-lg"><Upload size={16} /> Upload Image</button></Link>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div {...fadeUp(0.1)} className="grid-4" style={{ marginBottom: 28 }}>
        <StatCard value={history.length} label="Total Scans" color="var(--accent-light)" />
        <StatCard value="50K+" label="Medicines in DB" color="var(--success)" change="↑ Growing" />
        <StatCard value="95%" label="Accuracy Rate" color="var(--info)" />
        <StatCard value="< 3s" label="Avg. Scan Time" color="var(--warning)" />
      </motion.div>

      {/* Features */}
      <motion.div {...fadeUp(0.15)}>
        <h2 style={{ marginBottom: 16 }}>What can you do?</h2>
        <div className="grid-3" style={{ marginBottom: 28 }}>
          <FeatureCard
            icon={Camera} to="/scan"
            title="Live Camera Scan"
            desc="Use your webcam to scan medicine packaging in real-time with a guided overlay."
            color="var(--accent-light)"
          />
          <FeatureCard
            icon={Upload} to="/upload"
            title="Upload an Image"
            desc="Upload any photo of a medicine strip or box for instant AI-powered analysis."
            color="var(--success)"
          />
          <FeatureCard
            icon={Search} to="/library"
            title="Medicine Library"
            desc="Browse and search our comprehensive database of 50,000+ medicines."
            color="var(--info)"
          />
        </div>
      </motion.div>

      {/* Recent */}
      <motion.div {...fadeUp(0.2)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2>Recent Scans</h2>
          <Link to="/history" className="btn btn-ghost btn-sm">View all <ArrowRight size={12} /></Link>
        </div>
        {history.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon"><Clock size={28} /></div>
            <h3>No scans yet</h3>
            <p style={{ fontSize: '0.875rem' }}>Start by scanning or uploading a medicine image</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {history.slice(0, 3).map((item, i) => (
              <div key={i} className="history-item">
                <div className="history-thumb">
                  {item.image ? <img src={item.image} alt="" /> : <Pill size={20} color="var(--accent-light)" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name || 'Unknown'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.type} · {item.date}</div>
                </div>
                <span className={`badge ${item.confidence >= 0.75 ? 'badge-success' : 'badge-warning'}`}>
                  {Math.round((item.confidence || 0.8) * 100)}%
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}