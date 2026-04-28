// Context and Toast system
import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);
const HistoryContext = createContext(null);

export function AppProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('scan-history') || '[]'); }
    catch { return []; }
  });

  const addToast = useCallback((msg, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const addHistory = useCallback((entry) => {
    const updated = [entry, ...history].slice(0, 50);
    setHistory(updated);
    localStorage.setItem('scan-history', JSON.stringify(updated));
  }, [history]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem('scan-history');
  }, []);

  return (
    <HistoryContext.Provider value={{ history, addHistory, clearHistory }}>
      <ToastContext.Provider value={addToast}>
        {children}
        <ToastContainer toasts={toasts} />
      </ToastContext.Provider>
    </HistoryContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
export const useHistory = () => useContext(HistoryContext);

function ToastContainer({ toasts }) {
  const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  const colors = { success: '#22c55e', error: '#ef4444', info: '#6366f1', warning: '#f59e0b' };
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type} fade-in-up`}>
          <span style={{ color: colors[t.type], fontWeight: 700, fontSize: '1rem' }}>{icons[t.type]}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
