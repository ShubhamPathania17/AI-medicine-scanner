import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image, X, CheckCircle, AlertCircle, Microscope } from 'lucide-react';
import { scanImage } from '../services/api';
import { useToast, useHistory } from '../context/AppContext';
import MedicineResult from '../components/MedicineResult';
import { SkeletonResult } from '../components/Skeleton';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const toast = useToast();
  const { addHistory } = useHistory();

  const handleFile = useCallback((f) => {
    if (!f || !f.type.startsWith('image/')) {
      toast('Please select a valid image file', 'error'); return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null); setError('');
  }, [toast]);

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const data = await scanImage(file);
      setResult(data);
      addHistory({
        name: data.name, type: data.type, confidence: data.confidence,
        date: new Date().toLocaleDateString(), image: preview,
      });
      toast('Medicine identified!', 'success');
    } catch (e) {
      const msg = e?.response?.data?.detail || 'Analysis failed. Ensure the backend is running.';
      setError(msg);
      toast(msg, 'error');
    } finally { setLoading(false); }
  };

  const reset = () => {
    setFile(null); setPreview(null); setResult(null); setError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="page-content">
      <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Drop zone */}
          {!preview ? (
            <div
              className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
            >
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={e => handleFile(e.target.files[0])} />
              <div className="upload-zone-icon">
                <Upload size={24} />
              </div>
              <h3 style={{ marginBottom: 6 }}>Drop your image here</h3>
              <p style={{ fontSize: '0.875rem', marginBottom: 16 }}>or click to browse — PNG, JPG, WEBP supported</p>
              <button className="btn btn-secondary" onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}>
                <Image size={14} /> Choose File
              </button>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ position: 'relative' }}>
                <img src={preview} alt="Preview" style={{ width: '100%', display: 'block', maxHeight: 400, objectFit: 'contain', background: '#000' }} />
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 8 }}>
                  <span className="badge badge-success"><CheckCircle size={10} /> Ready</span>
                  <button className="btn btn-secondary btn-sm" onClick={reset}><X size={12} /></button>
                </div>
                <div style={{ padding: '12px 16px', background: 'var(--bg-card)', borderTop: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                    📄 {file?.name} · {(file?.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action */}
          {preview && (
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" onClick={reset}>Change Image</button>
              <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={handleAnalyze} disabled={loading || !file}>
                {loading
                  ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Analyzing...</>
                  : <><Microscope size={15} /> Identify Medicine</>}
              </button>
            </div>
          )}

          {/* Tips */}
          {!preview && (
            <div className="card">
              <h4 style={{ marginBottom: 12 }}>📷 Tips for better results</h4>
              {['Ensure the medicine name is clearly visible', 'Good lighting reduces OCR errors', 'Include the full strip or packaging', 'Avoid blurry or tilted images'].map((tip, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                  <span style={{ color: 'var(--accent-light)', fontWeight: 700, fontSize: '0.75rem', marginTop: 3 }}>0{i+1}</span>
                  <p style={{ fontSize: '0.85rem', margin: 0 }}>{tip}</p>
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{
                  background: 'var(--danger-subtle)', border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 'var(--radius-md)', padding: '12px 16px',
                  display: 'flex', gap: 10, fontSize: '0.875rem', color: 'var(--danger)',
                }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} /> {error}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Result */}
        {(loading || result) && (
          <AnimatePresence>
            {loading ? <SkeletonResult /> : result && <MedicineResult data={result} onClose={() => setResult(null)} />}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
