export default function Loading() {
  return (
    <div className="portal-shell" aria-busy="true" aria-label="Loading results">
      <div className="skeleton-card">
        <div className="skeleton-row" style={{ marginBottom: 18 }}>
          <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12 }} />
          <div style={{ flex: 1 }}>
            <div className="skeleton" style={{ width: "55%", height: 20, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: "38%", height: 12 }} />
          </div>
        </div>
        <div className="skeleton-row" style={{ gap: 12 }}>
          <div className="skeleton" style={{ flex: 1, height: 40 }} />
          <div className="skeleton" style={{ flex: 1, height: 40 }} />
          <div className="skeleton" style={{ flex: 1, height: 40 }} />
          <div className="skeleton" style={{ width: 140, height: 40 }} />
        </div>
      </div>

      <div className="skeleton-card">
        <div className="skeleton" style={{ width: 220, height: 22, marginBottom: 18 }} />
        <div className="skeleton-row" style={{ gap: 10, marginBottom: 18 }}>
          <div className="skeleton" style={{ flex: 1, height: 72 }} />
          <div className="skeleton" style={{ flex: 1, height: 72 }} />
          <div className="skeleton" style={{ flex: 1, height: 72 }} />
        </div>
        <div className="skeleton" style={{ width: "100%", height: 36, marginBottom: 10 }} />
        {[0, 1, 2, 3].map((i) => (
          <div className="skeleton" key={i} style={{ width: "100%", height: 44, marginBottom: 8 }} />
        ))}
      </div>
    </div>
  );
}
