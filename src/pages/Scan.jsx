import { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, FlipHorizontal, ZoomIn, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { scanImage } from '../services/api';
import { useToast, useHistory } from '../context/AppContext';
import MedicineResult from '../components/MedicineResult';
import { SkeletonResult } from '../components/Skeleton';

export default function Scan() {
  const webcamRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [captured, setCaptured] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [facingMode, setFacingMode] = useState('user');
  const toast = useToast();
  const { addHistory } = useHistory();

  const capture = useCallback(() => {
    if (!webcamRef.current) return;
    const imgSrc = webcamRef.current.getScreenshot();
    setCaptured(imgSrc);
    setCameraOn(false);
    setResult(null);
    setError('');
  }, []);

  const handleAnalyze = async () => {
    if (!captured) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const blob = await fetch(captured).then(r => r.blob());
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
      const data = await scanImage(file);
      setResult(data);
      addHistory({
        name: data.name, type: data.type, confidence: data.confidence,
        date: new Date().toLocaleDateString(), image: captured,
      });
      toast('Medicine identified successfully!', 'success');
    } catch (e) {
      const msg = e?.response?.data?.detail || 'Analysis failed. Backend may not be running.';
      setError(msg);
      toast(msg, 'error');
    } finally { setLoading(false); }
  };

  const reset = () => { setCaptured(null); setResult(null); setError(''); setCameraOn(false); };

  return (
    <div className="page-content">
      <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1fr' : '1fr', gap: 24, alignItems: 'start' }}>
        {/* Left panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Camera */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {!captured ? (
              <div className="camera-wrap" style={{ maxHeight: 400 }}>
                {cameraOn ? (
                  <>
                    <Webcam
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      videoConstraints={{ facingMode }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div className="scan-overlay">
                      <div className="scan-guide">
                        <div className="scan-line" />
                        <div className="scan-corner scan-corner-tl" />
                        <div className="scan-corner scan-corner-tr" />
                        <div className="scan-corner scan-corner-bl" />
                        <div className="scan-corner scan-corner-br" />
                      </div>
                      <div className="scan-hint">Align medicine text within the guide box</div>
                    </div>
                  </>
                ) : (
                  <div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    height: 320, background: 'var(--bg-secondary)', gap: 16
                  }}>
                    <div style={{
                      width: 72, height: 72, borderRadius: '50%',
                      background: 'var(--accent-subtle)', border: '2px solid var(--border-accent)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Camera size={32} color="var(--accent-light)" />
                    </div>
                    <p style={{ fontSize: '0.9rem' }}>Camera is off</p>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ position: 'relative' }}>
                <img src={captured} alt="Captured" style={{ width: '100%', display: 'block', maxHeight: 380, objectFit: 'contain', background: '#000' }} />
                <span className="badge badge-success" style={{ position: 'absolute', top: 12, left: 12 }}>
                  <CheckCircle size={10} /> Captured
                </span>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="card">
            {!captured ? (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className={`btn ${cameraOn ? 'btn-danger' : 'btn-primary'} btn-lg`}
                  style={{ flex: 1 }}
                  onClick={() => setCameraOn(v => !v)}
                >
                  <Camera size={16} />
                  {cameraOn ? 'Stop Camera' : 'Start Camera'}
                </button>
                {cameraOn && (
                  <>
                    <button className="btn btn-primary btn-lg" style={{ flex: 2 }} onClick={capture}>
                      <ZoomIn size={16} /> Capture Frame
                    </button>
                    <button className="btn btn-secondary" onClick={() => setFacingMode(m => m === 'user' ? 'environment' : 'user')}>
                      <FlipHorizontal size={15} />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-secondary" onClick={reset} style={{ flex: 1 }}>
                  <RefreshCw size={15} /> Retake
                </button>
                <button className="btn btn-primary btn-lg" style={{ flex: 2 }} onClick={handleAnalyze} disabled={loading}>
                  {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Analyzing...</> : <><Camera size={15} /> Analyze Medicine</>}
                </button>
              </div>
            )}
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{
                  background: 'var(--danger-subtle)', border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 'var(--radius-md)', padding: '12px 16px',
                  display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.875rem', color: 'var(--danger)',
                }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} /> {error}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Result panel */}
        {(loading || result) && (
          <AnimatePresence>
            {loading ? <SkeletonResult /> : result && <MedicineResult data={result} onClose={() => setResult(null)} />}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}