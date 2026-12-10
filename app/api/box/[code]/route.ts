import { getContainer, getHolds, getVoyage } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = await getContainer(`ctr_${code.toLowerCase()}`);
  if (!c) return Response.json({ ok: false, error: "not found" }, { status: 404 });
  const [voyage, holds] = await Promise.all([c.voyageId ? getVoyage(c.voyageId) : null, getHolds(true)]);
  const hold = holds.find((h) => h.containerId === c.id) ?? null;
  return Response.json({ ok: true, container: c, voyage, hold });
}
