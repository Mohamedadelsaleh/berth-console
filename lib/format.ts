export const day = (iso: string | Date) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export const clock = (iso: string | Date) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export const kg = (n: number) => n.toLocaleString("en-GB");

export const usd = (n: number) =>
  "USD " + n.toLocaleString("en-GB", { maximumFractionDigits: 0 });

export const temp = (n: number | null) => (n === null ? "—" : `${n.toFixed(1)}°C`);

export function rel(iso: string | Date): string {
  const ms = new Date(iso).getTime() - Date.now();
  const h = Math.round(ms / 3600000);
  if (Math.abs(h) < 1) return "now";
  if (Math.abs(h) < 48) return h > 0 ? `in ${h}h` : `${-h}h ago`;
  const d = Math.round(h / 24);
  return d > 0 ? `in ${d}d` : `${-d}d ago`;
}

export const todayLine = () =>
  new Date().toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
