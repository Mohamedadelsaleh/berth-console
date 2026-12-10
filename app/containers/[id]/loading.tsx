export default function Loading() {
  return (
    <div className="page" aria-busy="true">
      <div className="sk" style={{ width: 120, height: 10 }} />
      <div className="headline">
        <div className="sk" style={{ width: 180, height: 44 }} />
        <div className="sk" style={{ width: "min(460px,88%)", height: 12, marginTop: 12 }} />
      </div>
      {Array.from({ length: 8 }).map((_, i) => (
        <div className="sk" key={i} style={{ height: 22, marginTop: 1 }} />
      ))}
    </div>
  );
}
