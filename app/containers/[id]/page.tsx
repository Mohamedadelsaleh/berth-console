import Link from "next/link";
import { notFound } from "next/navigation";
import { getContainer, getHolds, getVoyage } from "@/lib/data";
import { CONTAINER_STATUS, HOLD_REASON } from "@/lib/types";
import { clock, day, kg, rel, temp, usd } from "@/lib/format";
import { Headline, Sentence, StateBar, SummaryRow } from "@/components/ui";
import { ActionButton } from "@/components/action-button";
import { clearHold, moveContainer, placeHold } from "@/lib/actions";

export const dynamic = "force-dynamic";

const FILL: Record<string, 0 | 1 | 2 | 3> = {
  in_transit: 1,
  at_berth: 2,
  in_yard: 2,
  held: 1,
  released: 3,
  delivered: 3,
};

const WHERE: Record<string, string> = {
  in_transit: "At sea",
  at_berth: "Alongside",
  in_yard: "In the yard",
  held: "Stopped",
  released: "Released",
  delivered: "Delivered",
};

export default async function ContainerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await getContainer(id);
  if (!c) notFound();
  const [voyage, holds] = await Promise.all([c.voyageId ? getVoyage(c.voyageId) : null, getHolds(true)]);
  const hold = holds.find((h) => h.containerId === c.id);
  const nextCall = voyage?.calls.find((x) => x.status !== "done");

  const headline =
    c.status === "held"
      ? { value: "Held", unit: hold ? HOLD_REASON[hold.reason].toLowerCase() : "at the gate", tone: "held" as const }
      : c.status === "delivered"
        ? { value: "Delivered", unit: `${rel(c.lastInspection)}`, tone: "plain" as const }
        : nextCall
          ? { value: rel(nextCall.arrive), unit: `to ${nextCall.code}`, tone: "accent" as const }
          : { value: WHERE[c.status], unit: c.pod, tone: "plain" as const };

  return (
    <div className="page">
      <div className="h" style={{ marginTop: 0 }}>
        <h2>
          <Link href="/containers">← Register</Link>
        </h2>
        <span className="mono">{c.code}</span>
      </div>

      <Headline
        value={headline.value}
        unit={headline.unit}
        tone={headline.tone}
        sub={
          <>
            {c.code} · {c.kind} · {c.pol} → {c.pod}
            {voyage ? ` on ${voyage.vessel}` : ""}.{" "}
            {hold
              ? `Stopped ${rel(hold.openedAt)} for ${HOLD_REASON[hold.reason].toLowerCase()}: ${hold.note}`
              : c.status === "in_transit"
                ? "Under way, nothing outstanding."
                : "Clear to move."}
          </>
        }
      />

      <div className="acts" style={{ marginBottom: 14 }}>
        <StateBar filled={FILL[c.status]} />
        <span className="mono" style={{ fontSize: 10, color: "var(--dim)", letterSpacing: ".1em" }}>
          GATED · AFLOAT · LANDED
        </span>
        <span style={{ flex: 1 }} />
        {c.status !== "held" ? (
          <form action={placeHold}>
            <input type="hidden" name="containerId" value={c.id} />
            <input type="hidden" name="reason" value="customs" />
            <input type="hidden" name="note" value="Placed from the container record." />
            <ActionButton label="Place hold" tone="stop" title="Place a hold">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                <rect x="2" y="1" width="3" height="10" fill="currentColor" />
                <rect x="7" y="1" width="3" height="10" fill="currentColor" />
              </svg>
            </ActionButton>
          </form>
        ) : hold ? (
          <form action={clearHold}>
            <input type="hidden" name="holdId" value={hold.id} />
            <ActionButton label="Clear hold" tone="go" title="Clear the hold">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                <path d="M2 6.4 4.6 9 10 3.2" stroke="currentColor" strokeWidth="1.8" fill="none" />
              </svg>
            </ActionButton>
          </form>
        ) : null}
        {c.status !== "held" && c.status !== "delivered" ? (
          <form action={moveContainer}>
            <input type="hidden" name="containerId" value={c.id} />
            <input type="hidden" name="to" value={c.status === "in_yard" ? "delivered" : "in_yard"} />
            <ActionButton label={c.status === "in_yard" ? "Mark delivered" : "Move to yard"} tone="go" title={c.status === "in_yard" ? "Mark delivered" : "Move to yard"}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                <path d="M6 1v10M6 11 2.4 7.4M6 11l3.6-3.6" stroke="currentColor" strokeWidth="1.6" fill="none" />
              </svg>
            </ActionButton>
          </form>
        ) : null}
      </div>

      <SummaryRow
        what={`${c.kind} · ${c.commodity}`}
        count={`${kg(c.grossKg)} kg`}
        amount={usd(c.valueUsd)}
        ref_={c.seal}
        href={`/containers/${c.id}#events`}
        hrefLabel="History"
      />

      <div className="two" style={{ marginTop: 18 }}>
        <div>
          <div className="h" style={{ marginTop: 0 }}>
            <h2>Record</h2>
            <span>as at {day(c.lastInspection)} {clock(c.lastInspection)}Z</span>
          </div>
          <dl>
            <div className="dl">
              <dt>ISO type</dt>
              <dd>{c.iso}</dd>
            </div>
            <div className="dl">
              <dt>Tare / payload</dt>
              <dd>
                {kg(c.tareKg)} / {kg(c.payloadKg)} kg
              </dd>
            </div>
            <div className="dl">
              <dt>Gross</dt>
              <dd>{kg(c.grossKg)} kg</dd>
            </div>
            <div className="dl">
              <dt>Setpoint / now</dt>
              <dd>
                {temp(c.tempSetC)} / {temp(c.tempNowC)}
              </dd>
            </div>
            <div className="dl">
              <dt>Humidity</dt>
              <dd>{c.humidityPct === null ? "—" : `${c.humidityPct}%`}</dd>
            </div>
            <div className="dl">
              <dt>Condition</dt>
              <dd>{c.condition}</dd>
            </div>
            <div className="dl">
              <dt>Consignee</dt>
              <dd style={{ fontFamily: "var(--font-ui)" }}>{c.consignee}</dd>
            </div>
            <div className="dl">
              <dt>Voyage</dt>
              <dd style={{ fontFamily: "var(--font-ui)" }}>
                {voyage ? <Link href={`/voyages/${voyage.id}`}>{voyage.ref}</Link> : "—"}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <div className="h" style={{ marginTop: 0 }}>
            <h2 id="events">History</h2>
            <span>{c.events.length} events</span>
          </div>
          {c.events.length === 0 ? (
            <p className="empty">No events recorded.</p>
          ) : (
            [...c.events].reverse().map((e, i) => (
              <div className="row" key={i} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}>
                <span>
                  {e.label}
                  <span style={{ display: "block", color: "var(--dim)", fontSize: 11 }}>{e.note}</span>
                </span>
                <span className="mono" style={{ fontSize: 10, color: "var(--dim)", textAlign: "right" }}>
                  {day(e.at)}
                  <br />
                  {clock(e.at)}Z
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
