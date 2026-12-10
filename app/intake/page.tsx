import { getVoyages, getPorts } from "@/lib/data";
import { Headline } from "@/components/ui";
import { ActionButton } from "@/components/action-button";
import { gateIn } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function Intake() {
  const [voyages, ports] = await Promise.all([getVoyages(), getPorts()]);

  return (
    <div className="page">
      <Headline
        value="Gate in"
        sub={
          <>
            A box only exists on this console once it is gated in. It lands in the yard, with a seal, an ISO type and a
            first event on its history.
          </>
        }
      />

      <form action={gateIn} className="form" style={{ marginTop: 18 }}>
        <div className="field">
          <label htmlFor="code">Container code</label>
          <input id="code" name="code" placeholder="MSCU1234567" required pattern="[A-Za-z]{4}[0-9]{7}" />
        </div>
        <div className="field">
          <label htmlFor="iso">ISO type</label>
          <input id="iso" name="iso" defaultValue="42G1" />
        </div>
        <div className="field">
          <label htmlFor="consignee">Consignee</label>
          <input id="consignee" name="consignee" placeholder="Nile Textiles" required />
        </div>
        <div className="field">
          <label htmlFor="commodity">Commodity</label>
          <input id="commodity" name="commodity" placeholder="Cotton piece goods" />
        </div>
        <div className="field">
          <label htmlFor="pol">Port of loading</label>
          <select id="pol" name="pol" required defaultValue="">
            <option value="" disabled>
              Choose
            </option>
            {ports.map((p) => (
              <option key={p.code} value={p.code}>
                {p.code} — {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pod">Port of discharge</label>
          <select id="pod" name="pod" required defaultValue="">
            <option value="" disabled>
              Choose
            </option>
            {ports.map((p) => (
              <option key={p.code} value={p.code}>
                {p.code} — {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="grossKg">Gross weight, kg</label>
          <input id="grossKg" name="grossKg" type="number" min="1000" step="10" placeholder="28400" required />
        </div>
        <div className="field">
          <label htmlFor="tempSetC">Reefer setpoint, °C (blank = dry)</label>
          <input id="tempSetC" name="tempSetC" type="number" step="0.1" placeholder="4.0" />
        </div>
        <div className="field wide">
          <label htmlFor="voyageId">Booked on voyage</label>
          <select id="voyageId" name="voyageId" defaultValue="">
            <option value="">Not booked yet</option>
            {voyages.map((v) => (
              <option key={v.id} value={v.id}>
                {v.ref} — {v.vessel}
              </option>
            ))}
          </select>
        </div>
        <div className="wide" style={{ marginTop: 4 }}>
          <ActionButton label="Gate in this box" tone="go">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
              <path d="M6 1v8M6 9 2.6 5.6M6 9l3.4-3.4" stroke="currentColor" strokeWidth="1.6" fill="none" />
            </svg>
          </ActionButton>
          <span className="mono" style={{ fontSize: 10, color: "var(--dim)", marginLeft: 10 }}>
            writes to the live database
          </span>
        </div>
      </form>
    </div>
  );
}
