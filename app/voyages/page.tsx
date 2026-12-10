import Link from "next/link";
import { getVoyages, getContainers } from "@/lib/data";
import { day, rel } from "@/lib/format";
import { Headline } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Voyages() {
  const [voyages, containers] = await Promise.all([getVoyages(), getContainers()]);
  const next = voyages
    .flatMap((v) => v.calls.filter((c) => c.status !== "done").map((c) => ({ v, c })))
    .sort((a, b) => a.c.arrive.localeCompare(b.c.arrive))[0];

  return (
    <div className="page">
      <Headline
        value={voyages.length}
        unit={voyages.length === 1 ? "voyage" : "voyages"}
        tone="accent"
        sub={
          next ? (
            <>
              {next.v.vessel} is next in, {rel(next.c.arrive)} at {next.c.name} on berth {next.c.berth}.
            </>
          ) : (
            <>No calls expected. Nothing to work.</>
          )
        }
      />

      <div style={{ marginTop: 14, overflowX: "auto" }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Ref</th>
              <th>Vessel</th>
              <th>IMO</th>
              <th>Service</th>
              <th>Calls</th>
              <th className="n">Boxes</th>
              <th className="n">Next call</th>
            </tr>
          </thead>
          <tbody>
            {voyages.map((v) => {
              const boxes = containers.filter((c) => c.voyageId === v.id).length;
              const nx = v.calls.find((c) => c.status !== "done");
              return (
                <tr key={v.id}>
                  <td>
                    <Link href={`/voyages/${v.id}`} className="mono">
                      {v.ref}
                    </Link>
                  </td>
                  <td>{v.vessel}</td>
                  <td className="mono" style={{ color: "var(--dim)" }}>
                    {v.imo}
                  </td>
                  <td>{v.service}</td>
                  <td className="mono">{v.calls.map((c) => c.code).join(" · ")}</td>
                  <td className="n">{boxes}</td>
                  <td className="n">{nx ? `${nx.code} ${day(nx.arrive)}` : "complete"}</td>
                </tr>
              );
            })}
            {voyages.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty">
                  No voyages on file.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
