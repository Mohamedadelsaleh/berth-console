import Link from "next/link";
import type { ReactNode } from "react";

export function Headline({
  value,
  unit,
  sub,
  tone,
}: {
  value: string | number;
  unit?: string;
  sub?: ReactNode;
  tone?: "accent" | "held" | "late" | "plain";
}) {
  const color =
    tone === "held" ? "var(--st-held)" : tone === "late" ? "var(--st-late)" : tone === "accent" ? "var(--accent)" : "var(--text)";
  return (
    <div className="headline">
      <div className="headline__v" style={{ color }}>
        {value}
        {unit ? <span className="headline__u">{unit}</span> : null}
      </div>
      {sub ? <p className="headline__sub">{sub}</p> : null}
    </div>
  );
}

/** Three segments, filled by progress. Never a checklist. */
export function StateBar({ filled, tone }: { filled: 0 | 1 | 2 | 3; tone?: string }) {
  return (
    <span className="sbar" role="img" aria-label={`${filled} of 3 stages complete`}>
      {[0, 1, 2].map((i) => (
        <i key={i} data-on={i < filled ? "true" : "false"} style={i < filled && tone ? { background: tone } : undefined} />
      ))}
    </span>
  );
}

export function Sentence({ children, tone }: { children: ReactNode; tone?: string }) {
  return (
    <p className="sentence" style={tone ? { color: tone } : undefined}>
      {children}
    </p>
  );
}

export function Readout({ k, v, href }: { k: string; v: ReactNode; href?: string }) {
  const body = (
    <>
      <span className="strip__k">{k}</span>
      <span className="strip__v">{v}</span>
    </>
  );
  return href ? (
    <Link href={href} className="strip__cell">
      {body}
    </Link>
  ) : (
    <div className="strip__cell">{body}</div>
  );
}

export function Panel({
  title,
  aside,
  children,
  href,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  href?: string;
}) {
  return (
    <section className="panelbox">
      <header className="panelbox__h">
        <span>{title}</span>
        {href ? (
          <Link href={href} style={{ color: "var(--accent)" }}>
            All
          </Link>
        ) : (
          <span className="mono" style={{ color: "var(--dim)" }}>
            {aside}
          </span>
        )}
      </header>
      <div className="panelbox__b">{children}</div>
    </section>
  );
}

/** One row: what it is, how many, how much, the reference, and a way in. */
export function SummaryRow({
  what,
  count,
  amount,
  ref_,
  href,
  hrefLabel = "Open",
}: {
  what: string;
  count: string;
  amount: string;
  ref_: string;
  href: string;
  hrefLabel?: string;
}) {
  return (
    <div className="sumrow">
      <span className="sumrow__what">{what}</span>
      <span className="mono">{count}</span>
      <span className="mono">{amount}</span>
      <span className="mono" style={{ color: "var(--dim)" }}>
        {ref_}
      </span>
      <Link href={href} className="sumrow__go">
        {hrefLabel}
      </Link>
    </div>
  );
}
