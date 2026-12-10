export default function Loading() {
  return (
    <div className="page" aria-busy="true">
      <div className="headline">
        <div className="sk" style={{ width: 210, height: 44 }} />
        <div className="sk" style={{ width: "min(520px,90%)", height: 12, marginTop: 12 }} />
      </div>
      <div className="strip">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div className="strip__cell" key={i}>
            <div className="sk" style={{ width: 54, height: 8 }} />
            <div className="sk" style={{ width: 40, height: 16, marginTop: 8 }} />
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, display: "grid", gap: 1 }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <div className="sk" key={i} style={{ height: 26 }} />
        ))}
      </div>
    </div>
  );
}
