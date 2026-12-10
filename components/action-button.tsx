"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export function ActionButton({
  children,
  label,
  tone,
  title,
}: {
  children: ReactNode;
  label: string;
  tone?: "go" | "stop";
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="iconbtn"
      data-tone={tone ?? "plain"}
      disabled={pending}
      aria-label={label}
      title={title ?? label}
    >
      {pending ? <span className="iconbtn__spin" aria-hidden /> : children}
    </button>
  );
}
