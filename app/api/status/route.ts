import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const d = await db();
    const [containers, voyages, holds, ports] = await Promise.all([
      d.collection("containers").countDocuments(),
      d.collection("voyages").countDocuments(),
      d.collection("holds").countDocuments({ status: "open" }),
      d.collection("ports").countDocuments(),
    ]);
    return Response.json({ ok: true, db: d.databaseName, counts: { containers, voyages, holds, ports } });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
