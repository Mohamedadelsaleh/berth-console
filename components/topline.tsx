"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SECTIONS } from "@/components/rail-nav";

type Theme = "light" | "dark";

export function Topline() {
  const path = usePathname() || "/";
  const current = SECTIONS.find((s) => (s.href === "/" ? path === "/" : path.startsWith(s.href))) ?? SECTIONS[0];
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
    <div className="topline">
      <span className="topline__title">
        {current.code} · {current.label} <span style={{ color: "var(--dim)", fontWeight: 400 }}>— {current.note}</span>
      </span>
      <div className="topline__tools">
        <button
          className="themebtn"
          onClick={() => choose(theme === "dark" ? "light" : "dark")}
          aria-label={`Switch to ${theme === "dark" ? "day" : "night"} shift`}
        >
          <i aria-hidden />
          {theme === "dark" ? "Night" : "Day"}
        </button>
      </div>
    </div>
  );
}
