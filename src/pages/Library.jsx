import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Pill, BookOpen, X, Info, AlertTriangle, Loader2 } from 'lucide-react';
import { searchMedicine, getLibrary } from '../services/api';
import { useToast } from '../context/AppContext';
import { SkeletonLibraryCard } from '../components/Skeleton';

function MedCard({ med, onClick }) {
  return (
    <motion.div className="library-card" onClick={() => onClick(med)}
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <Pill size={15} color="var(--accent-light)" />
        <h4 style={{ fontSize: '0.95rem' }}>{med.name}</h4>
      </div>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>{med.generic_name}</p>
      <span className="pill pill-accent" style={{ marginBottom: 10 }}><Pill size={9} /> {med.type || 'Tablet'}</span>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 8 }}>
        {med.uses?.slice(0, 60)}{med.uses?.length > 60 ? '…' : ''}
      </p>
    </motion.div>
  );
}

function DetailModal({ med, onClose }) {
  if (!med) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }} onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)', padding: 28, maxWidth: 500, width: '100%',
          maxHeight: '80vh', overflowY: 'auto',
        }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>{med.name}</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{med.generic_name}</p>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 6 }}><X size={16} /></button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <span className="pill pill-accent"><Pill size={10} /> {med.type || 'Tablet'}</span>
          {med.source === 'openFDA' && <span className="pill" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}><Info size={10} /> Global DB</span>}
        </div>
        <div className="result-section">
          <div className="result-section-title"><Info size={11} color="var(--info)" /> Uses</div>
          <div className="result-section-content">{med.uses || 'Information not available.'}</div>
        </div>
        {med.warnings && (
          <div className="result-section">
            <div className="result-section-title"><AlertTriangle size={11} color="var(--warning)" /> Warnings</div>
            <div style={{
              background: 'var(--warning-subtle)', border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 'var(--radius-sm)', padding: '10px 14px',
              color: 'var(--warning)', fontSize: '0.875rem',
            }}>{med.warnings}</div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// Debounce hook
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function Library() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [medicines, setMedicines] = useState([]);
  const [total, setTotal] = useState(0);
  const toast = useToast();

  const fetchLibrary = useCallback(async () => {
    setLoading(true);
    try {
      if (debouncedQuery.trim().length >= 2) {
        const res = await searchMedicine(debouncedQuery);
        setMedicines(res.results || []);
        setTotal(res.count || 0);
      } else if (debouncedQuery.trim().length === 0) {
        const res = await getLibrary(1);
        setMedicines(res.data || []);
        setTotal(res.total || 0);
      } else {
        // Less than 2 chars, just clear search results but keep initial library
        setMedicines([]);
        setTotal(0);
      }
    } catch (err) {
      console.error(err);
      toast('Failed to load medicines.', 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, toast]);

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  return (
    <div className="page-content">
      {/* Search */}
      <div className="input-icon-wrap" style={{ marginBottom: 24 }}>
        <Search className="input-icon" />
        <input
          className="input"
          placeholder="Search global medicine database (OpenFDA)..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {loading && <Loader2 className="input-icon" style={{ left: 'auto', right: 14, animation: 'spin 1s linear infinite' }} />}
      </div>

      <div style={{ marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {debouncedQuery.trim().length >= 2 
            ? `Found ${total} global results for "${debouncedQuery}"` 
            : `Showing local library (${total} items)`}
        </span>
      </div>

      {loading ? (
        <div className="grid-3">
          {[1,2,3,4,5,6].map(i => <SkeletonLibraryCard key={i} />)}
        </div>
      ) : medicines.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><BookOpen size={24} /></div>
          <h3>No results</h3>
          <p style={{ fontSize: '0.875rem' }}>Try a different search term to query the global database.</p>
        </div>
      ) : (
        <div className="grid-3">
          {medicines.map((med, i) => <MedCard key={i} med={med} onClick={setSelected} />)}
        </div>
      )}

      <DetailModal med={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
