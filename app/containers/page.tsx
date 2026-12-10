import Link from "next/link";
import { getContainers } from "@/lib/data";
import { CONTAINER_STATUS, type ContainerStatus } from "@/lib/types";
import { kg, temp, rel } from "@/lib/format";
import { Headline } from "@/components/ui";

export const dynamic = "force-dynamic";

const TABS: { key: string; label: string }[] = [
  { key: "", label: "All" },
  { key: "in_transit", label: "Afloat" },
  { key: "at_berth", label: "Alongside" },
  { key: "in_yard", label: "Yard" },
  { key: "held", label: "Held" },
  { key: "delivered", label: "Delivered" },
];

export default async function Containers({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "" } = await searchParams;
  const all = await getContainers();
  const rows = status ? all.filter((c) => c.status === status) : all;
  const gross = rows.reduce((n, c) => n + c.grossKg, 0);

  return (
    <div className="page">
      <Headline
        value={rows.length}
        unit={rows.length === 1 ? "box" : "boxes"}
        sub={
          <>
            {status ? CONTAINER_STATUS[status as ContainerStatus] : "Every box on file"} · {kg(gross)} kg gross ·{" "}
            {rows.filter((c) => c.tempSetC !== null).length} reefer
          </>
        }
      />

      <div className="tabs">
        {TABS.map((t) => (
          <Link key={t.key} href={t.key ? `/containers?status=${t.key}` : "/containers"} data-on={status === t.key ? "true" : "false"}>
            {t.label}
          </Link>
        ))}
      </div>

      <div style={{ marginTop: 14, overflowX: "auto" }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Code</th>
              <th>Lane</th>
              <th>Kind</th>
              <th>State</th>
              <th className="n">Temp</th>
              <th className="n">Gross kg</th>
              <th>Consignee</th>
              <th className="n">Inspected</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty">
                  No boxes in this state.
                </td>
              </tr>
            ) : (
              rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/containers/${c.id}`} className="mono">
                      {c.code}
                    </Link>
                  </td>
                  <td className="mono" style={{ color: "var(--muted)" }}>
                    {c.pol} → {c.pod}
                  </td>
                  <td>{c.kind}</td>
                  <td className="box__status" data-s={c.status} style={{ padding: 0 }}>
                    {CONTAINER_STATUS[c.status]}
                  </td>
                  <td className="n">{c.tempSetC === null ? "—" : temp(c.tempNowC)}</td>
                  <td className="n">{kg(c.grossKg)}</td>
                  <td>{c.consignee}</td>
                  <td className="n" style={{ color: "var(--dim)" }}>
                    {rel(c.lastInspection)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
