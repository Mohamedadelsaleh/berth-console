"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "Board" },
  { href: "/containers", label: "Register" },
  { href: "/voyages", label: "Voyages" },
  { href: "/holds", label: "Holds" },
  { href: "/ports", label: "Ports" },
  { href: "/intake", label: "Intake" },
];

type Theme = "light" | "dark";

export function Topline() {
  const path = usePathname() || "/";
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    if (t === "light" || t === "dark") setTheme(t);
  }, []);

  function choose(next: Theme) {
    if (next === theme) return;
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("berth-theme", next);
    } catch {}
  }

  return (
    <header className="topbar">
      <Link href="/" className="mark">
        <i aria-hidden />
        BERTH
      </Link>
      <nav className="topnav" aria-label="Sections">
        {NAV.map((n) => {
          const on = n.href === "/" ? path === "/" : path.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} data-on={on ? "true" : "false"}>
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="topbar__right">
        <button className="themebtn" onClick={() => choose(theme === "dark" ? "light" : "dark")} aria-label="Switch shift">
          <i aria-hidden />
          {theme === "dark" ? "Night" : "Day"}
        </button>
      </div>
    </header>
  );
}
