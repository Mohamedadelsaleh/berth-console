"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CONTAINER_STATUS, HOLD_REASON, type Container, type Hold, type Voyage } from "@/lib/types";
import { day, clock, kg, rel, temp, usd } from "@/lib/format";
import { StateBar, SummaryRow } from "@/components/ui";
import { ActionButton } from "@/components/action-button";
import { clearHold, moveContainer, placeHold } from "@/lib/actions";

const FILL: Record<string, 0 | 1 | 2 | 3> = {
  in_transit: 1,
  at_berth: 2,
  in_yard: 2,
  held: 1,
  released: 3,
  delivered: 3,
};

type Payload = { container: Container; voyage: Voyage | null; hold: Hold | null };

export function Sheet() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const code = params.get("box");
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const close = useCallback(() => {
    const next = new URLSearchParams(params.toString());
    next.delete("box");
    const q = next.toString();
    router.replace(q ? `${path}?${q}` : path, { scroll: false });
  }, [params, path, router]);

  useEffect(() => {
    if (!code) {
      setData(null);
      setError(null);
      return;
    }
    let live = true;
    setData(null);
    setError(null);
    fetch(`/api/box/${encodeURIComponent(code)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("That box is not on file."))))
      .then((j) => live && setData({ container: j.container, voyage: j.voyage, hold: j.hold }))
      .catch((e) => live && setError(e.message || "Could not load the record."));
    return () => {
      live = false;
    };
  }, [code]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  if (!code) return null;
  const c = data?.container;

  return (
    <div className="sheetwrap" role="dialog" aria-modal="true" aria-label={c ? `Container ${c.code}` : "Container record"}>
      <button className="sheetwrap__scrim" aria-label="Close record" onClick={close} />
      <div className="sheet">
        <div className="sheet__head">
          <span className="sheet__code">{code}</span>
          <button className="iconbtn sheet__close" onClick={close} aria-label="Close">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
              <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </button>
        </div>

        {error ? <p className="empty">{error}</p> : null}
        {!c && !error ? (
          <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
            <div className="sk" style={{ width: 180, height: 40 }} />
            <div className="sk" style={{ width: "80%", height: 12 }} />
            <div className="sk" style={{ width: "60%", height: 12 }} />
          </div>
        ) : null}

        {c ? (
          <>
            <h3>
              {c.status === "held"
                ? "Held"
                : c.status === "delivered"
                  ? "Delivered"
                  : c.status === "in_transit"
                    ? "At sea"
                    : c.status === "at_berth"
                      ? "Alongside"
                      : c.status === "released"
                        ? "Released"
                        : "In yard"}
            </h3>
            <p className="sheet__sub">
              {c.kind} · {c.pol} → {c.pod}
              {data?.voyage ? ` on ${data.voyage.vessel}` : ""}.{" "}
              {data?.hold
                ? `Stopped ${rel(data.hold.openedAt)} for ${HOLD_REASON[data.hold.reason].toLowerCase()}: ${data.hold.note}`
                : c.status === "in_transit"
                  ? "Under way, nothing outstanding."
                  : "Clear to move."}
            </p>

            <div className="acts">
              <StateBar filled={FILL[c.status]} />
              <span style={{ flex: 1 }} />
              {c.status !== "held" ? (
                <form action={placeHold}>
                  <input type="hidden" name="containerId" value={c.id} />
                  <input type="hidden" name="reason" value="customs" />
                  <input type="hidden" name="note" value="Placed from the board." />
                  <ActionButton label="Place hold" tone="stop">
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                      <rect x="2" y="1" width="3" height="10" fill="currentColor" />
                      <rect x="7" y="1" width="3" height="10" fill="currentColor" />
                    </svg>
                  </ActionButton>
                </form>
              ) : data?.hold ? (
                <form action={clearHold}>
                  <input type="hidden" name="holdId" value={data.hold.id} />
                  <ActionButton label="Clear hold" tone="go">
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
                  <ActionButton label={c.status === "in_yard" ? "Mark delivered" : "Move to yard"} tone="go">
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                      <path d="M6 1v10M6 11 2.4 7.4M6 11l3.6-3.6" stroke="currentColor" strokeWidth="1.6" fill="none" />
                    </svg>
                  </ActionButton>
                </form>
              ) : null}
            </div>

            <SummaryRow
              what={`${c.commodity}`}
              count={`${kg(c.grossKg)} kg`}
              amount={usd(c.valueUsd)}
              ref_={c.seal}
              href={`/containers/${c.id}`}
              hrefLabel="Full sheet"
            />

            <div className="h">
              <h2>Record</h2>
              <span>{CONTAINER_STATUS[c.status]}</span>
            </div>
            <dl>
              <div className="dl"><dt>ISO type</dt><dd>{c.iso}</dd></div>
              <div className="dl"><dt>Tare / payload</dt><dd>{kg(c.tareKg)} / {kg(c.payloadKg)} kg</dd></div>
              <div className="dl"><dt>Setpoint / now</dt><dd>{temp(c.tempSetC)} / {temp(c.tempNowC)}</dd></div>
              <div className="dl"><dt>Condition</dt><dd>{c.condition}</dd></div>
              <div className="dl"><dt>Consignee</dt><dd>{c.consignee}</dd></div>
              <div className="dl"><dt>Voyage</dt><dd>{data?.voyage?.ref ?? "—"}</dd></div>
            </dl>

            <div className="h">
              <h2>History</h2>
              <span>{c.events.length} events</span>
            </div>
            {[...c.events].reverse().map((e, i) => (
              <div className="row" key={i}>
                <span>
                  {e.label}
                  <span style={{ display: "block", color: "var(--dim)", fontSize: 11 }}>{e.note}</span>
                </span>
                <span className="mono" style={{ fontSize: 9.5, color: "var(--dim)", textAlign: "right" }}>
                  {day(e.at)}
                  <br />
                  {clock(e.at)}Z
                </span>
              </div>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}
