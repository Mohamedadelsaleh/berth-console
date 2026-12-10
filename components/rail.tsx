import { db } from "@/lib/db";
import { RailNav } from "@/components/rail-nav";

async function counts() {
  try {
    const d = await db();
    const [holds, afloat, alongside] = await Promise.all([
      d.collection("holds").countDocuments({ status: "open" }),
      d.collection("containers").countDocuments({ status: "in_transit" }),
      d.collection("voyages").countDocuments({ "calls.status": "alongside" }),
    ]);
    return { holds, afloat, alongside, ok: true };
  } catch {
    return { holds: 0, afloat: 0, alongside: 0, ok: false };
  }
}

export async function Rail() {
  const c = await counts();
  return (
    <aside className="rail">
      <div className="rail__brand">
        <span className="rail__dot" aria-hidden />
        <span className="rail__name">Berth</span>
      </div>
      <RailNav holds={c.holds} />
      <div className="rail__foot">
        <div className="rail__readout">
          <span>AFLOAT</span>
          <b>{c.afloat}</b>
        </div>
        <div className="rail__readout">
          <span>ALONGSIDE</span>
          <b>{c.alongside}</b>
        </div>
        <div className="rail__readout">
          <span>DB</span>
          <b>{c.ok ? "LIVE" : "DOWN"}</b>
        </div>
      </div>
    </aside>
  );
}
