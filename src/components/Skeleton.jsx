export function SkeletonResult() {
  return (
    <div className="result-card">
      <div className="result-header">
        <div className="skeleton" style={{ width: 56, height: 56, borderRadius: 'var(--radius-md)', flexShrink: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="skeleton" style={{ height: 28, width: '55%', borderRadius: 6 }} />
          <div className="skeleton" style={{ height: 16, width: '35%', borderRadius: 6 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="skeleton" style={{ height: 22, width: 80, borderRadius: 100 }} />
            <div className="skeleton" style={{ height: 22, width: 100, borderRadius: 100 }} />
          </div>
        </div>
      </div>
      <div className="result-body">
        {[1,2,3].map(i => (
          <div key={i} className="result-section">
            <div className="skeleton" style={{ height: 12, width: 80, borderRadius: 4, marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 16, width: '90%', borderRadius: 4, marginBottom: 6 }} />
            <div className="skeleton" style={{ height: 16, width: '70%', borderRadius: 4 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonCard({ height = 100 }) {
  return <div className="skeleton" style={{ height, borderRadius: 'var(--radius-lg)', width: '100%' }} />;
}

export function SkeletonLibraryCard() {
  return (
    <div className="library-card" style={{ pointerEvents: 'none' }}>
      <div className="skeleton" style={{ height: 20, width: '60%', borderRadius: 4, marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '40%', borderRadius: 4, marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 14, width: '80%', borderRadius: 4 }} />
    </div>
  );
}
