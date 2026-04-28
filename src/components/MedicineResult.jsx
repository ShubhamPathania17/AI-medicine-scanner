import { motion } from 'framer-motion';
import {
  Pill, AlertTriangle, Info, List, Shuffle, CheckCircle2, XCircle, Zap
} from 'lucide-react';

function ConfidenceBar({ score }) {
  const pct = Math.round(score * 100);
  const color = pct >= 75 ? 'var(--success)' : pct >= 50 ? 'var(--warning)' : 'var(--danger)';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Confidence</span>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color }}>{pct}%</span>
      </div>
      <div className="confidence-bar">
        <motion.div
          className="confidence-fill"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
        />
      </div>
    </div>
  );
}

function Section({ icon: Icon, iconBg, label, children }) {
  return (
    <div className="result-section">
      <div className="result-section-title">
        <Icon size={12} style={{ color: iconBg }} />
        {label}
      </div>
      <div className="result-section-content">{children}</div>
    </div>
  );
}

export default function MedicineResult({ data, onClose }) {
  if (!data) return null;

  const {
    name, generic_name, brand_names, type, uses, warnings,
    side_effects, alternatives, confidence, manufacturer, dosage_form
  } = data;

  const confScore = typeof confidence === 'number' ? confidence : 0.8;
  const typeBadge = type || dosage_form || 'Unknown';

  return (
    <motion.div
      className="result-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* Header */}
      <div className="result-header">
        <div className="result-icon">
          <Pill size={24} color="var(--accent-light)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 style={{ marginBottom: 4 }}>{name || 'Unknown Medicine'}</h2>
            <span className={`badge ${confScore >= 0.75 ? 'badge-success' : confScore >= 0.5 ? 'badge-warning' : 'badge-danger'}`}>
              <CheckCircle2 size={11} />
              {confScore >= 0.75 ? 'High Confidence' : confScore >= 0.5 ? 'Medium' : 'Low Confidence'}
            </span>
          </div>
          {generic_name && (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              Generic: <strong style={{ color: 'var(--text-secondary)' }}>{generic_name}</strong>
            </p>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="pill pill-accent"><Pill size={10} /> {typeBadge}</span>
            {manufacturer && <span className="pill">{manufacturer}</span>}
          </div>
        </div>
        {onClose && (
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 6 }}>
            <XCircle size={18} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="result-body">
        <div style={{ marginBottom: 20 }}>
          <ConfidenceBar score={confScore} />
        </div>

        {uses && (
          <Section icon={Info} iconBg="var(--info)" label="Uses & Purpose">
            {Array.isArray(uses) ? uses.join(', ') : uses}
          </Section>
        )}

        {warnings && (
          <Section icon={AlertTriangle} iconBg="var(--warning)" label="Warnings">
            <div style={{
              background: 'var(--warning-subtle)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 14px',
              color: 'var(--warning)',
              fontSize: '0.875rem',
              lineHeight: 1.6,
            }}>
              {Array.isArray(warnings) ? warnings.slice(0, 2).join(' ') : warnings}
            </div>
          </Section>
        )}

        {side_effects && (
          <Section icon={List} iconBg="var(--danger)" label="Side Effects">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {(Array.isArray(side_effects) ? side_effects : side_effects.split(','))
                .slice(0, 8)
                .map((s, i) => (
                  <span key={i} className="pill">{s.trim()}</span>
                ))}
            </div>
          </Section>
        )}

        {alternatives && alternatives.length > 0 && (
          <Section icon={Shuffle} iconBg="var(--accent-light)" label="Possible Alternatives">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {alternatives.slice(0, 5).map((alt, i) => (
                <span key={i} className="pill pill-accent">{alt}</span>
              ))}
            </div>
          </Section>
        )}

        {brand_names && brand_names.length > 0 && (
          <Section icon={Zap} iconBg="var(--accent-light)" label="Brand Names">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {brand_names.slice(0, 6).map((b, i) => (
                <span key={i} className="pill">{b}</span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </motion.div>
  );
}
