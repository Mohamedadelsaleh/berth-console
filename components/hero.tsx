/**
 * The hero object: one 40ft box drawn isometrically in SVG, lit from the upper left.
 * It carries the fleet's state in its own paint, not in a table.
 */
export function Hero({
  boxes,
  afloat,
  alongside,
  held,
  needsYou,
  nextCall,
}: {
  boxes: number;
  afloat: number;
  alongside: number;
  held: number;
  needsYou: number;
  nextCall: string;
}) {
  const L = 600, H = 232, D = 250;
  const dx = D * 0.52, dy = D * 0.3;

  return (
    <div className="hero">
      <div className="hero__text">
        <div className="hero__k">Fleet state</div>
        <div className="hero__n">{boxes}</div>
        <div className="hero__cap">
          <b>{boxes}</b> boxes under this console, <b>{afloat}</b> of them at sea.
        </div>
        <div className="hero__small">
          {alongside} alongside · {held} stopped
        </div>
        <div className="hero__need" data-quiet={needsYou === 0 ? "true" : "false"}>
          {needsYou === 0 ? "Nothing is stuck. Every box is clear to move." : `${needsYou} ${needsYou === 1 ? "box needs" : "boxes need"} you`}
        </div>
        <div className="hero__next">{nextCall}</div>
      </div>

      <div className="hero__art">
        <svg viewBox="0 0 760 430" role="img" aria-label={`One container standing for ${boxes} boxes in the fleet`}>
          <defs>
            <linearGradient id="lit" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="var(--hero-hi)" stopOpacity="0.55" />
              <stop offset="0.55" stopColor="var(--hero-hi)" stopOpacity="0.06" />
              <stop offset="1" stopColor="#000" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="topFace" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0" stopColor="var(--face-top-2)" />
              <stop offset="1" stopColor="var(--face-top)" />
            </linearGradient>
            <linearGradient id="frontFace" x1="0" y1="0" x2="0.2" y2="1">
              <stop offset="0" stopColor="var(--face-front-2)" />
              <stop offset="1" stopColor="var(--face-front)" />
            </linearGradient>
            <radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="var(--hero-shadow)" stopOpacity="0.85" />
              <stop offset="1" stopColor="var(--hero-shadow)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* light pool on the ground */}
          <ellipse cx="392" cy="402" rx="330" ry="34" fill="url(#pool)" opacity="0.9" />

          <g transform="translate(52, 150)">
            {/* top face */}
            <polygon points={`0,0 ${dx},${-dy} ${L + dx},${-dy} ${L},0`} fill="url(#topFace)" />
            {/* right end (doors) */}
            <polygon points={`${L},0 ${L + dx},${-dy} ${L + dx},${H - dy} ${L},${H}`} fill="var(--face-end)" />
            {/* front face */}
            <polygon points={`0,0 ${L},0 ${L},${H} 0,${H}`} fill="url(#frontFace)" />

            {/* corrugation on the front: a dark groove and a lit edge each */}
            {Array.from({ length: 22 }).map((_, i) => {
              const x = 16 + i * ((L - 32) / 21);
              return (
                <g key={i}>
                  <rect x={x} y={10} width="7" height={H - 20} fill="var(--rib)" />
                  <rect x={x + 7} y={10} width="1.6" height={H - 20} fill="var(--rib-lit)" opacity="0.55" />
                </g>
              );
            })}
            {/* corrugation on the door end */}
            {Array.from({ length: 7 }).map((_, i) => {
              const t = (i + 0.5) / 7;
              const x = L + dx * t, y = -dy * t;
              return <rect key={i} x={x} y={y + 10} width="4" height={H - 22} fill="var(--rib)" opacity="0.7" />;
            })}
            {/* locking bars on the doors */}
            {[0.22, 0.4, 0.62, 0.8].map((t, i) => {
              const x = L + dx * t, y = -dy * t;
              return <rect key={i} x={x} y={y + 16} width="2.5" height={H - 34} fill="var(--face-end-bar)" opacity="0.85" />;
            })}
            {/* edge highlights: one light from the upper left */}
            <polyline points={`0,0 ${dx},${-dy} ${L + dx},${-dy}`} fill="none" stroke="var(--edge-lit)" strokeWidth="1.6" opacity="0.7" />
            <line x1="0" y1="0" x2="0" y2={H} stroke="var(--edge-lit)" strokeWidth="1.4" opacity="0.5" />
            <line x1={L} y1="0" x2={L} y2={H} stroke="var(--edge-dark)" strokeWidth="1.4" opacity="0.8" />
            {/* top rail and bottom rail */}
            <rect x="0" y="0" width={L} height="7" fill="var(--rail)" />
            <rect x="0" y={H - 9} width={L} height="9" fill="var(--rail)" />
            {/* corner castings */}
            {[[0, 0], [L - 16, 0], [0, H - 14], [L - 16, H - 14]].map(([x, y], i) => (
              <rect key={i} x={x} y={y} width="16" height="14" fill="var(--cast)" />
            ))}
            {/* the signal stripe: the one accent on the object */}
            <rect x="0" y="9" width={L} height="5" fill="var(--accent)" />
            {/* state plate */}
            <g transform="translate(34, 44)">
              <rect width="196" height="52" fill="var(--accent)" />
              <text x="12" y="21" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="1.6" fill="var(--accent-ink)">
                ALOAD / ASTOP
              </text>
              <text x="12" y="41" fontFamily="var(--font-mono)" fontSize="14" letterSpacing="1" fill="var(--accent-ink)" fontWeight="600">
                {afloat} : {held}
              </text>
            </g>
            {/* code stencilled on the front */}
            <text x="266" y="86" fontFamily="var(--font-mono)" fontSize="17" letterSpacing="4" fill="var(--stencil)" opacity="0.8">
              BERTH 40ST
            </text>
          </g>

        </svg>
      </div>
    </div>
  );
}
