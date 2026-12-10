"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import type { Container, Hold, HoldReason } from "@/lib/types";

const now = () => new Date().toISOString();

function refresh(id?: string) {
  revalidatePath("/");
  revalidatePath("/containers");
  revalidatePath("/holds");
  revalidatePath("/voyages");
  if (id) revalidatePath(`/containers/${id}`);
}

export async function placeHold(formData: FormData) {
  const containerId = String(formData.get("containerId") || "");
  const reason = String(formData.get("reason") || "customs") as HoldReason;
  const note = String(formData.get("note") || "").trim() || "Opened from the console.";
  if (!containerId) throw new Error("No container given");
  const d = await db();
  const c = await d.collection<Container>("containers").findOne({ id: containerId });
  if (!c) throw new Error("Container not found");
  if (c.status === "held") return;
  await d.collection<Hold>("holds").insertOne({
    id: `hold_${Date.now().toString(36)}`,
    containerId,
    containerCode: c.code,
    reason,
    openedAt: now(),
    openedBy: "Console",
    status: "open",
    note,
  } as Hold);
  await d.collection<Container>("containers").updateOne(
    { id: containerId },
    {
      $set: { status: "held", previousStatus: c.status },
      $push: { events: { at: now(), label: "Hold placed", note: `${reason}: ${note}`, by: "Console" } },
    } as any,
  );
  refresh(containerId);
}

export async function clearHold(formData: FormData) {
  const holdId = String(formData.get("holdId") || "");
  if (!holdId) throw new Error("No hold given");
  const d = await db();
  const h = await d.collection<Hold>("holds").findOne({ id: holdId });
  if (!h || h.status !== "open") return;
  await d.collection<Hold>("holds").updateOne({ id: holdId }, { $set: { status: "cleared", clearedAt: now() } });
  const c = await d.collection<Container>("containers").findOne({ id: h.containerId });
  if (c && c.status === "held") {
    await d.collection<Container>("containers").updateOne(
      { id: c.id },
      {
        $set: { status: c.previousStatus ?? "in_yard" },
        $push: { events: { at: now(), label: "Hold cleared", note: `${h.reason} cleared`, by: "Console" } },
      } as any,
    );
  }
  refresh(h.containerId);
}

export async function moveContainer(formData: FormData) {
  const id = String(formData.get("containerId") || "");
  const to = String(formData.get("to") || "");
  const allowed = ["at_berth", "in_yard", "released", "delivered"] as const;
  if (!allowed.includes(to as any)) throw new Error("Unknown state");
  const d = await db();
  const c = await d.collection<Container>("containers").findOne({ id });
  if (!c) throw new Error("Container not found");
  if (c.status === "held" && to !== "in_yard") throw new Error("Box is held");
  const label =
    to === "at_berth" ? "Alongside" : to === "in_yard" ? "To yard" : to === "released" ? "Released to consignee" : "Delivered";
  await d.collection<Container>("containers").updateOne(
    { id },
    {
      $set: { status: to, previousStatus: c.status },
      $push: { events: { at: now(), label, note: `Moved from ${c.status}`, by: "Console" } },
    } as any,
  );
  refresh(id);
}

export async function gateIn(formData: FormData) {
  const code = String(formData.get("code") || "").trim().toUpperCase();
  const consignee = String(formData.get("consignee") || "").trim();
  const commodity = String(formData.get("commodity") || "").trim();
  const pol = String(formData.get("pol") || "").trim().toUpperCase();
  const pod = String(formData.get("pod") || "").trim().toUpperCase();
  const grossKg = Number(formData.get("grossKg") || 0);
  const tempRaw = String(formData.get("tempSetC") || "").trim();
  const voyageId = String(formData.get("voyageId") || "").trim() || null;
  if (!/^[A-Z]{4}\d{7}$/.test(code)) throw new Error("Container code must be 4 letters and 7 digits");
  if (!consignee || !pol || !pod) throw new Error("Consignee and both ports are required");
  if (!Number.isFinite(grossKg) || grossKg <= 0) throw new Error("Gross weight must be a positive number");
  const d = await db();
  const dupe = await d.collection("containers").findOne({ code });
  if (dupe) throw new Error(`${code} is already on file`);
  const id = `ctr_${Date.now().toString(36)}`;
  const tempSetC = tempRaw === "" ? null : Number(tempRaw);
  const doc: Container = {
    id,
    code,
    iso: String(formData.get("iso") || "42G1"),
    kind: tempSetC === null ? "Dry 40ft" : "Reefer 40ft",
    seal: `SL${Math.floor(Math.random() * 900000 + 100000)}`,
    tareKg: 3750,
    payloadKg: Math.max(0, grossKg - 3750),
    grossKg,
    status: "in_yard",
    voyageId,
    pol,
    pod,
    tempSetC,
    tempNowC: tempSetC === null ? null : tempSetC,
    humidityPct: tempSetC === null ? null : 65,
    lastInspection: now(),
    condition: "A",
    consignee,
    commodity: commodity || "General cargo",
    valueUsd: 0,
    events: [{ at: now(), label: "Gated in", note: `${pol} → ${pod}`, by: "Intake desk" }],
  };
  await d.collection<Container>("containers").insertOne(doc as any);
  refresh(id);
  redirect(`/containers/${id}`);
}
