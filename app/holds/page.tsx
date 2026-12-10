import Link from "next/link";
import { getHolds } from "@/lib/data";
import { HOLD_REASON } from "@/lib/types";
import { day, clock, rel } from "@/lib/format";
import { Headline } from "@/components/ui";
import { ActionButton } from "@/components/action-button";
import { clearHold } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function Holds() {
  const holds = await getHolds();
  const open = holds.filter((h) => h.status === "open");
  const oldest = open[open.length - 1];

  return (
    <div className="page">
      <Headline
        value={open.length}
        unit={open.length === 1 ? "box stopped" : "boxes stopped"}
        tone={open.length ? "held" : "accent"}
        sub={
          oldest ? (
            <>
              Oldest has been stopped {rel(oldest.openedAt)} ({HOLD_REASON[oldest.reason].toLowerCase()}, {oldest.containerCode}
              ). Nothing moves until each is cleared.
            </>
          ) : (
            <>Nothing is held. Every box on file is clear to move.</>
          )
        }
      />

      <div className="h">
        <h2>Open</h2>
        <span>{open.length}</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Box</th>
              <th>Reason</th>
              <th>Note</th>
              <th className="n">Opened</th>
              <th className="n">Age</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {open.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty">
                  No open holds.
                </td>
              </tr>
            ) : (
              open.map((h) => (
                <tr key={h.id}>
                  <td>
                    <Link href={`/containers/${h.containerId}`} className="mono">
                      {h.containerCode}
                    </Link>
                  </td>
                  <td style={{ color: "var(--st-held)" }}>{HOLD_REASON[h.reason]}</td>
                  <td style={{ color: "var(--muted)" }}>{h.note}</td>
                  <td className="n">
                    {day(h.openedAt)} {clock(h.openedAt)}
                  </td>
                  <td className="n">{rel(h.openedAt)}</td>
                  <td style={{ textAlign: "right", width: 48 }}>
                    <form action={clearHold} style={{ display: "inline-flex" }}>
                      <input type="hidden" name="holdId" value={h.id} />
                      <ActionButton label={`Clear hold on ${h.containerCode}`} tone="go" title="Clear this hold">
                        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                          <path d="M2 6.4 4.6 9 10 3.2" stroke="currentColor" strokeWidth="1.8" fill="none" />
                        </svg>
                      </ActionButton>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="h">
        <h2>Cleared</h2>
        <span>{holds.length - open.length}</span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl">
          <tbody>
            {holds.filter((h) => h.status === "cleared").length === 0 ? (
              <tr>
                <td className="empty">Nothing cleared yet.</td>
              </tr>
            ) : (
              holds
                .filter((h) => h.status === "cleared")
                .map((h) => (
                  <tr key={h.id}>
                    <td className="mono">{h.containerCode}</td>
                    <td>{HOLD_REASON[h.reason]}</td>
                    <td style={{ color: "var(--muted)" }}>{h.note}</td>
                    <td className="n" style={{ color: "var(--dim)" }}>
                      cleared {h.clearedAt ? day(h.clearedAt) : "—"}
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
