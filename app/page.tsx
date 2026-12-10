import { Suspense } from "react";
import Link from "next/link";
import { getBoard } from "@/lib/data";
import { CONTAINER_STATUS, HOLD_REASON } from "@/lib/types";
import { day, kg, rel, temp } from "@/lib/format";
import { Sheet } from "@/components/sheet";
import { Hero } from "@/components/hero";

export const dynamic = "force-dynamic";

const LEGEND = ["in_transit", "at_berth", "in_yard", "held", "released", "delivered"] as const;

export default async function Board() {
  const { containers, voyages, holds, stats } = await getBoard();
  const reefer = containers.filter(
    (c) => c.tempSetC !== null && c.tempNowC !== null && Math.abs(c.tempNowC - c.tempSetC) > 1.5,
  );
  const needsYou = new Set([...holds.map((h) => h.containerId), ...reefer.map((c) => c.id)]).size;
  const openCalls = voyages.flatMap((v) =>
    v.calls.filter((c) => c.status !== "done").map((c) => ({ v, c })),
  );
  const nowMs = Date.now();
  const upcoming = openCalls
    .filter((x) => new Date(x.c.arrive).getTime() >= nowMs)
    .sort((a, b) => a.c.arrive.localeCompare(b.c.arrive))[0];
  const past = openCalls
    .filter((x) => new Date(x.c.arrive).getTime() < nowMs)
    .sort((a, b) => b.c.arrive.localeCompare(a.c.arrive))[0];
  const nextCall = upcoming
    ? `Next call · ${upcoming.v.vessel} · ${upcoming.c.name} · ${rel(upcoming.c.arrive)}`
    : past
      ? `Last call · ${past.v.vessel} · ${past.c.name} · ${rel(past.c.arrive)}`
      : "No calls on the board";
  const unbooked = containers.filter((c) => !c.voyageId || !voyages.some((v) => v.id === c.voyageId));

  return (
    <div className="page">
      <Hero
        boxes={stats.total}
        afloat={stats.afloat}
        alongside={stats.alongside}
        held={containers.filter((c) => c.status === "held").length}
        needsYou={needsYou}
        nextCall={nextCall}
      />

      <div className="h">
        <h2>Voyage bands</h2>
        <span>
          {containers.length} boxes · {voyages.length} voyages · {kg(stats.grossKg)} kg gross · tick height is weight
        </span>
      </div>

      <div className="bands">
        {voyages.map((v) => {
          const boxes = containers.filter((c) => c.voyageId === v.id);
          const done = v.calls.filter((c) => c.status === "done").length;
          const nextOpen = v.calls.findIndex((c) => c.status !== "done");
          const heavy = Math.max(...boxes.map((b) => b.grossKg), 1);
          return (
            <section className="band" key={v.id}>
              <div className="band__head">
                <div>
                  <div className="band__ref">{v.ref}</div>
                  <div className="band__vessel">
                    <Link href={`/voyages/${v.id}`}>{v.vessel}</Link>
                  </div>
                  <div className="band__meta">
                    {done}/{v.calls.length} calls worked · {v.service} · {kg(boxes.reduce((s, b) => s + b.grossKg, 0))} kg
                  </div>
                </div>
                <div className="band__num">
                  <b>{boxes.length}</b>
                  <small>boxes</small>
                </div>
              </div>
              <div className="band__track">
                <div className="band__line" />
                {v.calls.map((c, i) => (
                  <div
                    className={`band__port${i === 0 || i === v.calls.length - 1 || i === nextOpen ? "" : " band__port--mid"}`}
                    key={c.code + i}
                    data-s={c.status}
                    data-pos={i === 0 ? "first" : i === v.calls.length - 1 ? "last" : "mid"}
                    style={{ left: `calc(${((i + 0.5) / v.calls.length) * 100}% )` }}
                  >
                    <b>
                      {c.code} <em>{day(c.arrive).slice(0, 6)}</em>
                    </b>
                    <small>{c.name}</small>
                    <i />
                  </div>
                ))}
                <div className="ticks">
                  {boxes.map((b, j) => (
                    <Link
                      key={b.id}
                      href={`?box=${b.code}`}
                      scroll={false}
                      className="tick"
                      data-s={b.status}
                      style={{
                        left: `${((j + 0.5) / boxes.length) * 100}%`,
                        height: 10 + Math.round((b.grossKg / heavy) * 30),
                      }}
                      title={`${b.code} · ${CONTAINER_STATUS[b.status]} · ${kg(b.grossKg)} kg`}
                    />
                  ))}
                </div>
                <div className="band__foot">
                  {rel(v.calls[0].arrive)} → {rel(v.calls[v.calls.length - 1].arrive)}
                </div>
              </div>
            </section>
          );
        })}

        {unbooked.length ? (
          <section className="band">
            <div className="band__head">
              <div>
                <div className="band__ref">UNBOOKED</div>
                <div className="band__vessel">Waiting for a voyage</div>
                <div className="band__meta">in the yard with no sailing assigned</div>
              </div>
              <div className="band__num">
                <b>{unbooked.length}</b>
                <small>boxes</small>
              </div>
            </div>
            <div className="band__track">
              <div className="band__line" />
              <div className="ticks">
                {unbooked.map((b, j) => (
                  <Link
                    key={b.id}
                    href={`?box=${b.code}`}
                    scroll={false}
                    className="tick"
                    data-s={b.status}
                    style={{ left: `${((j + 0.5) / unbooked.length) * 100}%`, height: 18 }}
                    title={b.code}
                  />
                ))}
              </div>
              <div className="band__foot">no sailing yet</div>
            </div>
          </section>
        ) : null}
      </div>

      <div className="h">
        <h2>Key</h2>
        <span>state colour, not a second accent</span>
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontFamily: "var(--font-mono)", fontSize: 9.5, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>
        {LEGEND.map((s) => (
          <span key={s} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <i style={{ width: 9, height: 14, background: `var(--st-${s === "in_transit" ? "transit" : s === "at_berth" ? "berth" : s === "in_yard" ? "yard" : s === "held" ? "held" : s === "released" ? "ok" : "yard"})`, display: "inline-block" }} />
            {CONTAINER_STATUS[s]}
          </span>
        ))}
      </div>

      <div className="h">
        <h2>Waiting on you</h2>
        <span>{holds.length} holds · {reefer.length} reefer alarms</span>
      </div>
      <div className="two">
        <div className="panelbox">
          <div className="panelbox__h">
            <span>Holds</span>
            <Link href="/holds" style={{ color: "var(--accent)" }}>
              All
            </Link>
          </div>
          <div className="panelbox__b">
            {holds.length === 0 ? (
              <p className="empty">Nothing held.</p>
            ) : (
              holds.map((h) => (
                <div className="row" key={h.id}>
                  <Link href={`?box=${h.containerCode}`} scroll={false}>
                    <b>{h.containerCode}</b> · {HOLD_REASON[h.reason]}
                  </Link>
                  <span className="mono" style={{ color: "var(--st-held)" }}>
                    {rel(h.openedAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="panelbox">
          <div className="panelbox__h">
            <span>Reefer watch</span>
            <span>±1.5°C</span>
          </div>
          <div className="panelbox__b">
            {reefer.length === 0 ? (
              <p className="empty">Every setpoint holding.</p>
            ) : (
              reefer.map((c) => (
                <div className="row" key={c.id}>
                  <Link href={`?box=${c.code}`} scroll={false}>
                    <b>{c.code}</b> set {temp(c.tempSetC)}
                  </Link>
                  <span className="mono" style={{ color: "var(--st-late)" }}>
                    {temp(c.tempNowC)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Suspense fallback={null}>
        <Sheet />
      </Suspense>
    </div>
  );
}
