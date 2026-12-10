"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="page">
      <div className="headline">
        <div className="headline__v" style={{ color: "var(--st-late)", fontSize: "clamp(34px,5vw,52px)" }}>
          Console offline
        </div>
        <p className="headline__sub">
          {error.message || "The database did not answer."} Nothing was written. Try again, and if it keeps failing the
          Atlas user or the connection string needs a look.
        </p>
      </div>
      <button className="btn" onClick={reset} style={{ marginTop: 12 }}>
        Try again
      </button>
    </div>
  );
}
