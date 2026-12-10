import { db } from "@/lib/db";
import type { Container, Hold, Port, Voyage } from "@/lib/types";

const strip = <T,>(docs: any[]): T[] =>
  docs.map((d) => {
    const { _id, ...rest } = d;
    return rest as T;
  });

export async function getContainers(limit = 400): Promise<Container[]> {
  const d = await db();
  const docs = await d.collection("containers").find({}).limit(limit).toArray();
  return strip<Container>(docs).sort((a, b) => a.code.localeCompare(b.code));
}

export async function getContainer(id: string): Promise<Container | null> {
  const d = await db();
  const doc = await d.collection("containers").findOne({ id });
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest as unknown as Container;
}

export async function getHolds(onlyOpen = false): Promise<Hold[]> {
  const d = await db();
  const docs = await d.collection("holds").find(onlyOpen ? { status: "open" } : {}).toArray();
  return strip<Hold>(docs).sort((a, b) => (a.openedAt < b.openedAt ? 1 : -1));
}

export async function getVoyages(): Promise<Voyage[]> {
  const d = await db();
  const docs = await d.collection("voyages").find({}).toArray();
  return strip<Voyage>(docs).sort((a, b) => a.ref.localeCompare(b.ref));
}

export async function getVoyage(id: string): Promise<Voyage | null> {
  const d = await db();
  const doc = await d.collection("voyages").findOne({ id });
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest as unknown as Voyage;
}

export async function getPorts(): Promise<Port[]> {
  const d = await db();
  const docs = await d.collection("ports").find({}).toArray();
  return strip<Port>(docs).sort((a, b) => a.code.localeCompare(b.code));
}

export interface BoardStats {
  total: number;
  afloat: number;
  alongside: number;
  yard: number;
  holds: number;
  reeferAlarms: number;
  onTimePct: number;
  grossKg: number;
}

export async function getBoard() {
  const [containers, voyages, holds] = await Promise.all([getContainers(), getVoyages(), getHolds(true)]);
  const afloat = containers.filter((c) => c.status === "in_transit").length;
  const alongside = containers.filter((c) => c.status === "at_berth").length;
  const yard = containers.filter((c) => c.status === "in_yard" || c.status === "released").length;
  const reeferAlarms = containers.filter(
    (c) => c.tempSetC !== null && c.tempNowC !== null && Math.abs(c.tempNowC - c.tempSetC) > 1.5,
  ).length;
  const held = containers.filter((c) => c.status === "held").length;
  const stats: BoardStats = {
    total: containers.length,
    afloat,
    alongside,
    yard,
    holds: holds.length,
    reeferAlarms,
    onTimePct: containers.length ? Math.round(((containers.length - held) / containers.length) * 100) : 100,
    grossKg: containers.reduce((n, c) => n + (c.grossKg || 0), 0),
  };
  return { containers, voyages, holds, stats };
}
