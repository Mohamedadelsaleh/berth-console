"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const SECTIONS = [
  { href: "/", code: "01", label: "Console", note: "Every box moving or waiting" },
  { href: "/containers", code: "02", label: "Containers", note: "The full register" },
  { href: "/voyages", code: "03", label: "Voyages", note: "Vessels and port calls" },
  { href: "/holds", code: "04", label: "Holds", note: "What cannot move" },
  { href: "/ports", code: "05", label: "Ports", note: "Berths and gates" },
];

export function RailNav({ holds }: { holds: number }) {
  const path = usePathname() || "/";
  return (
    <nav className="rail__nav" aria-label="Sections">
      {SECTIONS.map((s) => {
        const on = s.href === "/" ? path === "/" : path.startsWith(s.href);
        return (
          <Link key={s.href} href={s.href} className="rail__item" data-on={on ? "true" : "false"}>
            <span>{s.code}</span>
            <span>{s.label}</span>
            {s.href === "/holds" && holds > 0 ? <span className="rail__count">{holds}</span> : <span />}
          </Link>
        );
      })}
    </nav>
  );
}
