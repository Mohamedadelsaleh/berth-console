import Link from "next/link";
import { getBoard } from "@/lib/data";
import { CONTAINER_STATUS, HOLD_REASON, type Container } from "@/lib/types";
import { day, kg, rel, temp } from "@/lib/format";
import { Headline, Panel, Readout, Sentence } from "@/components/ui";

export const dynamic = "force-dynamic";

const POS: Record<string, number> = {
  in_transit: 0.55,
  at_berth: 0.78,
  in_yard: 0.9,
  released: 0.95,
  delivered: 1,
  held: 0.55,
};

function Box({ c }: { c: Container }) {
  return (
    <Link href={`/containers/${c.id}`} className="box">
      <span className="box__code">{c.code}</span>
      <span className="box__lane">
        {c.pol} → {c.pod}
      </span>
      <span className="box__temp">{c.tempSetC === null ? "dry" : temp(c.tempNowC)}</span>
      <span className="box__status" data-s={c.status}>
        {CONTAINER_STATUS[c.status]}
      </span>
      <span style={{ padding: "7px 10px" }}>
        <span className="spine">
          <i style={{ width: `${(POS[c.status] ?? 0.4) * 100}%` }} />
        </span>
      </span>
    </Link>
  );
}

export default async function Console() {
  const { containers, voyages, holds, stats } = await getBoard();
  const reefer = containers.filter(
    (c) => c.tempSetC !== null && c.tempNowC !== null && Math.abs(c.tempNowC - c.tempSetC) > 1.5,
  );
  const needsYou = new Set([...holds.map((h) => h.containerId), ...reefer.map((c) => c.id)]).size;

  const nextCall = voyages
    .flatMap((v) => v.calls.filter((c) => c.status === "expected").map((c) => ({ v, c })))
    .sort((a, b) => a.c.arrive.localeCompare(b.c.arrive))[0];

  return (
    <div className="page">
      <Headline
        value={needsYou}
        unit={needsYou === 1 ? "box needs you" : "boxes need you"}
        tone={needsYou ? "held" : "accent"}
        sub={
          <>
            {needsYou === 0
              ? "Nothing is stuck. Every box on file is clear to move."
              : `${holds.length} held${holds.length === 1 ? "" : ""} and ${reefer.length} reefer off setpoint.`}{" "}
            {nextCall
              ? `Next vessel is ${nextCall.v.vessel} at ${nextCall.c.name}, ${rel(nextCall.c.arrive)}.`
              : "No vessel calls are expected."}
          </>
        }
      />

      <div className="strip">
        <Readout k="On file" v={stats.total} href="/containers" />
        <Readout k="Afloat" v={stats.afloat} href="/containers?status=in_transit" />
        <Readout k="Alongside" v={stats.alongside} href="/containers?status=at_berth" />
        <Readout k="In yard" v={stats.yard} href="/containers?status=in_yard" />
        <Readout k="Clear to move" v={`${stats.onTimePct}%`} />
        <Readout k="Gross on file" v={`${Math.round(stats.grossKg / 1000)}t`} />
      </div>

      <div className="h">
        <h2>Container strip</h2>
        <span>every box, newest state first</span>
      </div>

      <div className="two">
        <div>
          <div className="cols">
            <span>Code</span>
            <span>Lane</span>
            <span>Temp</span>
            <span>State</span>
            <span>Progress</span>
          </div>
          <div className="boxes">
            {containers.length === 0 ? (
              <p className="empty">No containers on file yet. Gate one in from the intake desk.</p>
            ) : (
              containers.slice(0, 18).map((c) => <Box key={c.id} c={c} />)
            )}
          </div>
        </div>

        <div style={{ display: "grid", gap: 18 }}>
          <Panel title="Holds" href="/holds" aside={`${holds.length} open`}>
            {holds.length === 0 ? (
              <p className="empty">Nothing held.</p>
            ) : (
              holds.slice(0, 4).map((h) => (
                <div className="row" key={h.id}>
                  <span>
                    <b>{h.containerCode}</b> · {HOLD_REASON[h.reason]}
                  </span>
                  <span className="mono" style={{ color: "var(--st-held)" }}>
                    {rel(h.openedAt)}
                  </span>
                </div>
              ))
            )}
          </Panel>

          <Panel title="Reefer watch" aside="±1.5°C">
            {reefer.length === 0 ? (
              <p className="empty">Every setpoint holding.</p>
            ) : (
              reefer.slice(0, 4).map((c) => (
                <div className="row" key={c.id}>
                  <span>
                    <b>{c.code}</b>{" "}set {temp(c.tempSetC)}
                  </span>
                  <span className="mono" style={{ color: "var(--st-late)" }}> 
                    {temp(c.tempNowC)}
                  </span>
                </div>
              ))
            )}
          </Panel>

          <Panel title="Vessel legs" href="/voyages">
            <div className="legs" style={{ padding: "10px 12px" }}>
              {voyages.slice(0, 4).map((v) => (
                <div key={v.id} style={{ display: "grid", gap: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <Link href={`/voyages/${v.id}`}>{v.vessel}</Link>
                    <span className="mono" style={{ fontSize: 10, color: "var(--dim)" }}>
                      {v.calls.filter((c) => c.status !== "done").length} to go
                    </span>
                  </div>
                  <div className="leg__track">
                    {v.calls.map((c, i) => (
                      <span
                        key={c.code + i}
                        className="leg__bar"
                        data-s={c.status}
                        style={{ left: `${(i / v.calls.length) * 100}%`, width: `${100 / v.calls.length - 2}%` }}
                        title={`${c.name} · ${day(c.arrive)}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
              {voyages.length === 0 ? <p className="empty">No voyages on file.</p> : null}
            </div>
          </Panel>
        </div>
      </div>

      <div className="h">
        <h2>Today</h2>
        <span>{kg(stats.grossKg)} kg gross under management</span>
      </div>
      <Sentence>
        {stats.total} boxes across {voyages.length} voyages. {stats.alongside} alongside, {stats.afloat} at sea,{" "}
        {stats.yard} in yard.
      </Sentence>
    </div>
  );
}
