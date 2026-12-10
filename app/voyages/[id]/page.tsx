import Link from "next/link";
import { notFound } from "next/navigation";
import { getVoyage, getContainers } from "@/lib/data";
import { clock, day, rel } from "@/lib/format";
import { Headline } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function VoyagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await getVoyage(id);
  if (!v) notFound();
  const boxes = (await getContainers()).filter((c) => c.voyageId === v.id);
  const next = v.calls.find((c) => c.status !== "done");
  const done = v.calls.filter((c) => c.status === "done").length;

  return (
    <div className="page">
      <div className="h" style={{ marginTop: 0 }}>
        <h2>
          <Link href="/voyages">← Voyages</Link>
        </h2>
        <span className="mono">{v.ref}</span>
      </div>

      <Headline
        value={next ? rel(next.arrive) : "Complete"}
        unit={next ? `to ${next.code}` : undefined}
        tone="accent"
        sub={
          <>
            {v.vessel} · IMO {v.imo} · {v.carrier} {v.service}. {done} of {v.calls.length} calls worked,{" "}
            {boxes.length} boxes booked on this voyage.
          </>
        }
      />

      <div className="h">
        <h2>Port calls</h2>
        <span>left to right, in sailing order</span>
      </div>

      <div className="leg__track" style={{ height: 30, marginBottom: 8 }}>
        {v.calls.map((c, i) => (
          <span
            key={c.code + i}
            className="leg__bar"
            data-s={c.status}
            style={{ left: `${(i / v.calls.length) * 100}%`, width: `${100 / v.calls.length - 2}%`, top: 8, height: 10 }}
            title={`${c.name} · ${c.berth}`}
          />
        ))}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>#</th>
              <th>Port</th>
              <th>Berth</th>
              <th className="n">Arrive</th>
              <th className="n">Depart</th>
              <th>State</th>
            </tr>
          </thead>
          <tbody>
            {v.calls.map((c, i) => (
              <tr key={c.code + i}>
                <td className="mono" style={{ color: "var(--dim)" }}>
                  {String(i + 1).padStart(2, "0")}
                </td>
                <td>
                  {c.name} <span className="mono" style={{ color: "var(--dim)" }}>{c.code}</span>
                </td>
                <td className="mono">{c.berth}</td>
                <td className="n">
                  {day(c.arrive)} {clock(c.arrive)}
                </td>
                <td className="n">
                  {day(c.depart)} {clock(c.depart)}
                </td>
                <td className="mono" style={{ color: c.status === "alongside" ? "var(--accent)" : "var(--muted)" }}>
                  {c.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="h">
        <h2>Boxes on board</h2>
        <span>{boxes.length}</span>
      </div>
      <div className="boxes">
        {boxes.length === 0 ? (
          <p className="empty">No boxes booked on this voyage.</p>
        ) : (
          boxes.map((c) => (
            <Link key={c.id} href={`/containers/${c.id}`} className="box">
              <span className="box__code">{c.code}</span>
              <span className="box__lane">
                {c.pol} → {c.pod}
              </span>
              <span className="box__temp">{c.tempSetC === null ? "dry" : `${c.tempNowC?.toFixed(1)}°C`}</span>
              <span className="box__status" data-s={c.status}>
                {c.status}
              </span>
              <span className="mono" style={{ fontSize: 10, color: "var(--dim)" }}>
                {c.consignee}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
