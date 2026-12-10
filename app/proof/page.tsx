import { Headline } from "@/components/ui";

export const metadata = { title: "Numeral proof — Berth" };

const CODES = ["MRKU4820193", "TGHU7712045", "MSDU1140882", "CMAU9033471", "HLXU6620814"];
const FIGS = ["0 O o", "1 I l", "3 8 B", "5 S s", "2 Z z", "6 9 G", "7 T", "4 A"];

export default function Proof() {
  return (
    <div className="page">
      <Headline
        value="1,284.5"
        unit="kg tare"
        tone="accent"
        sub="Numeral proof: the display face at headline size, the text face with tabular figures everywhere a number is read in a column."
      />

      <div className="h">
        <h2>Headline numerals, display face</h2>
        <span>Barlow 600 · tabular</span>
      </div>
      <div style={{ display: "flex", gap: 26, flexWrap: "wrap", alignItems: "baseline" }}>
        {["0", "1", "4", "7", "8", "1,284.5", "-18.0°C", "48h"].map((n) => (
          <span key={n} style={{ fontSize: 54, fontWeight: 600, letterSpacing: "-.01em", fontVariantNumeric: "tabular-nums" }}>
            {n}
          </span>
        ))}
      </div>

      <div className="h">
        <h2>Column numerals, text face</h2>
        <span>Spline Sans Mono · tabular</span>
      </div>
      <div className="cols" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
        <span>Code</span>
        <span>Gross kg</span>
        <span>Temp</span>
        <span>Value</span>
      </div>
      {CODES.map((c, i) => (
        <div key={c} className="sumrow" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
          <span className="mono">{c}</span>
          <span className="mono">{(28400 + i * 731).toLocaleString("en-GB")}</span>
          <span className="mono">{i % 2 ? "-18.0°C" : "4.2°C"}</span>
          <span className="mono">USD {(186000 + i * 12000).toLocaleString("en-GB")}</span>
        </div>
      ))}

      <div className="h">
        <h2>Ambiguous pairs</h2>
        <span>check by eye at both sizes</span>
      </div>
      <div className="boxes" style={{ borderTop: "1px solid var(--rule)" }}>
        {FIGS.map((f) => (
          <div key={f} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", borderBottom: "1px solid var(--rule)" }}>
            <span style={{ fontSize: 22, fontVariantNumeric: "tabular-nums" }}>{f}</span>
            <span className="mono" style={{ fontSize: 16 }}>{f}</span>
          </div>
        ))}
      </div>

      <div className="h">
        <h2>Small sizes</h2>
        <span>10px, 11px, 12px, 13.5px</span>
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        <span className="mono" style={{ fontSize: 10, letterSpacing: ".06em" }}>10px · MRKU4820193 · 28,400 kg · -18.0°C</span>
        <span className="mono" style={{ fontSize: 11 }}>11px · MRKU4820193 · 28,400 kg · -18.0°C</span>
        <span className="mono" style={{ fontSize: 12 }}>12px · MRKU4820193 · 28,400 kg · -18.0°C</span>
        <span className="mono" style={{ fontSize: 13.5 }}>13.5px · MRKU4820193 · 28,400 kg · -18.0°C</span>
      </div>
    </div>
  );
}
