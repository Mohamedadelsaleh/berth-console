import { getPorts, getVoyages, getContainers } from "@/lib/data";
import { Headline } from "@/components/ui";
import { kg } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Ports() {
  const [ports, voyages, containers] = await Promise.all([getPorts(), getVoyages(), getContainers()]);
  const alongside = voyages.flatMap((v) => v.calls.filter((c) => c.status === "alongside").map((c) => ({ v, c })));

  return (
    <div className="page">
      <Headline
        value={alongside.length}
        unit={alongside.length === 1 ? "vessel alongside" : "vessels alongside"}
        tone="accent"
        sub={
          <>
            {ports.length} ports in the network, {kg(containers.reduce((n, c) => n + c.grossKg, 0))} kg of boxes moving
            through them.
          </>
        }
      />

      <div className="h">
        <h2>Berths</h2>
        <span>working now</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl">
          <tbody>
            {alongside.length === 0 ? (
              <tr>
                <td className="empty">No vessel alongside.</td>
              </tr>
            ) : (
              alongside.map(({ v, c }) => (
                <tr key={v.id + c.code}>
                  <td className="mono">{c.code}</td>
                  <td>{v.vessel}</td>
                  <td className="mono">berth {c.berth}</td>
                  <td className="n" style={{ color: "var(--accent)" }}>
                    alongside
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="h">
        <h2>Network</h2>
        <span>annual throughput, TEU</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Code</th>
              <th>Port</th>
              <th>Country</th>
              <th className="n">Berths</th>
              <th className="n">TEU / yr</th>
              <th>Zone</th>
            </tr>
          </thead>
          <tbody>
            {ports.map((p) => (
              <tr key={p.code}>
                <td className="mono">{p.code}</td>
                <td>{p.name}</td>
                <td style={{ color: "var(--muted)" }}>{p.country}</td>
                <td className="n">{p.berths}</td>
                <td className="n">{p.teuYear.toLocaleString("en-GB")}</td>
                <td className="mono" style={{ color: "var(--dim)" }}>
                  {p.timezone}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
